/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyleft open source: anyone may use, modify, and share this code,
 * provided distributed derivatives are also released under GPL-3.0.
 * See: https://choosealicense.com/licenses/gpl-3.0/
 */
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AppView,
  DerivedStatus,
  ElevationPoint,
  FilterState,
  Language,
  SkiAreaHub,
  SnowEstimate,
  SortKey,
  TrailSegment,
  TransitEstimate,
} from './types';
import {DEFAULT_ORIGIN, RAIL_ANCHORS, SKI_AREA_HUBS} from './data/skiAreas';
import {getHubLessonFlags} from './data/skiSchools';
import {TRANSLATIONS} from './i18n/translations';
import {readPref, writePref} from './services/cache';
import {fetchTransitConnections} from './services/transitApi';
import {fetchAllSnowEstimates} from './services/snowApi';
import {fetchHubTrails} from './services/trailsApi';
import {fetchTrailElevation, type ElevationSummary} from './services/elevationApi';
import {
  defaultDepartureInputs,
  formatDuration,
  haversineKm,
  inferAreaStatus,
} from './utils/format';
import {SwisstopoMap} from './components/SwisstopoMap';
import {FilterSidebar} from './components/FilterSidebar';
import {AreaDetailDrawer} from './components/AreaDetailDrawer';
import {AreasTableView} from './components/AreasTableView';
import {DataGuideView} from './components/DataGuideView';
import {OriginSearchInput} from './components/OriginSearchInput';
import {AreaSearchInput, normalizeSearch} from './components/AreaSearchInput';

const ALL_STATUSES: DerivedStatus[] = [
  'open',
  'likely_closed_no_snow',
  'no_report',
  'closed',
];

const INITIAL_FILTERS: FilterState = {
  maxTravelMin: 240,
  minAltitudeM: 400,
  minSnowCm: 0,
  regions: [],
  statuses: [...ALL_STATUSES],
  accessTypes: [],
  difficulties: [],
  styles: [],
  litOnly: false,
  favoritesOnly: false,
  openKmOnly: false,
  lessonFilters: [],
  searchText: '',
};

const LANGUAGES: Language[] = ['en', 'de', 'fr', 'it'];

interface OriginState {
  id: string | null;
  name: string;
  lat: number;
  lng: number;
}

interface AnchorSample {
  lat: number;
  lng: number;
  minutes: number;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => readPref<Language>('lang', 'en'));
  const [view, setView] = useState<AppView>('map');
  const [origin, setOrigin] = useState<OriginState>(() =>
    readPref<OriginState>('origin', DEFAULT_ORIGIN)
  );
  const defaultDep = useMemo(() => defaultDepartureInputs(), []);
  const [departureDate, setDepartureDate] = useState(defaultDep.date);
  const [departureTime, setDepartureTime] = useState(defaultDep.time);

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...INITIAL_FILTERS,
    maxTravelMin: readPref<number>('maxTravelMin', 240),
  }));
  const [sortKey, setSortKey] = useState<SortKey>('travelTime');
  const [showZones, setShowZones] = useState<boolean>(() =>
    readPref<boolean>('showZones', true)
  );
  const [showSlope, setShowSlope] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(
    () => new Set(readPref<string[]>('favorites', []))
  );

  // Live API states
  const [transitMap, setTransitMap] = useState<Record<string, TransitEstimate>>({});
  const [anchorTimes, setAnchorTimes] = useState<AnchorSample[]>([]);
  const [transitProgress, setTransitProgress] = useState({
    done: 0,
    total: SKI_AREA_HUBS.length,
    loading: false,
  });
  const [snowMap, setSnowMap] = useState<Record<string, SnowEstimate>>({});
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [trails, setTrails] = useState<TrailSegment[]>([]);
  const [trailsLoading, setTrailsLoading] = useState(false);
  const [trailsError, setTrailsError] = useState<string | null>(null);
  const [selectedTrailId, setSelectedTrailId] = useState<string | null>(null);
  const [elevation, setElevation] = useState<ElevationSummary | null>(null);
  const [elevationLoading, setElevationLoading] = useState(false);
  const [elevationError, setElevationError] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<ElevationPoint | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [mobilePanel, setMobilePanel] = useState<'map' | 'list'>('map');
  const [transitRetryTick, setTransitRetryTick] = useState(0);

  const transitAbortRef = useRef<AbortController | null>(null);
  const trailsAbortRef = useRef<AbortController | null>(null);
  const t = TRANSLATIONS[lang];

  // Persist user preferences locally
  useEffect(() => writePref('lang', lang), [lang]);
  useEffect(() => writePref('origin', origin), [origin]);
  useEffect(() => writePref('maxTravelMin', filters.maxTravelMin), [filters.maxTravelMin]);
  useEffect(() => writePref('showZones', showZones), [showZones]);
  useEffect(() => writePref('favorites', Array.from(favorites)), [favorites]);

  // 1. Fetch live ambient snow depth & temp for ALL 36 hubs in one fast Open-Meteo call
  useEffect(() => {
    let active = true;
    fetchAllSnowEstimates(SKI_AREA_HUBS)
      .then((data) => {
        if (active) setSnowMap(data);
      })
      .catch(() => {
        // Leave snowMap empty cleanly; UI displays "—" instead of fake data
      });
    return () => {
      active = false;
    };
  }, []);

  const showZonesRef = useRef(showZones);
  showZonesRef.current = showZones;

  // 2. Polite throttled wave queue fetching real ÖPNV durations from transport.opendata.ch
  // Anchors resolve FIRST (only when Transit Zones overlay is enabled) so zone contours render cleanly.
  useEffect(() => {
    if (transitAbortRef.current) {
      transitAbortRef.current.abort();
    }
    const ctrl = new AbortController();
    transitAbortRef.current = ctrl;

    const sortedHubs = [...SKI_AREA_HUBS].sort(
      (a, b) =>
        haversineKm(origin.lat, origin.lng, a.lat, a.lng) -
        haversineKm(origin.lat, origin.lng, b.lat, b.lng)
    );

    const initMap: Record<string, TransitEstimate> = {};
    sortedHubs.forEach((h) => {
      initMap[h.id] = {
        status: 'loading',
        connections: [],
        bestDurationMin: null,
        bestTransfers: null,
      };
    });
    setTransitMap(initMap);
    setAnchorTimes([]);
    setTransitProgress({done: 0, total: sortedHubs.length, loading: true});

    const runQueue = async () => {
      const concurrency = 2;
      let rateLimitHits = 0;
      let abortedForRateLimit = false;

      // Phase A: Sample 12 Swiss rail anchors in gentle waves only when Transit Zones are visible
      if (showZonesRef.current) {
        const resolvedAnchors: AnchorSample[] = [];
        for (let i = 0; i < RAIL_ANCHORS.length; i += concurrency) {
          if (ctrl.signal.aborted || abortedForRateLimit) break;
          const batch = RAIL_ANCHORS.slice(i, i + concurrency);
          let batchThrottled = false;

          await Promise.all(
            batch.map(async (anc) => {
              if (haversineKm(origin.lat, origin.lng, anc.lat, anc.lng) < 2.5) {
                resolvedAnchors.push({lat: anc.lat, lng: anc.lng, minutes: 0});
                return;
              }
              try {
                const conns = await fetchTransitConnections(
                  origin.name,
                  anc.transitStop,
                  departureDate,
                  departureTime,
                  ctrl.signal
                );
                if (conns.length > 0) {
                  const best = conns.reduce((p, c) =>
                    c.durationMinutes < p.durationMinutes ? c : p
                  );
                  resolvedAnchors.push({
                    lat: anc.lat,
                    lng: anc.lng,
                    minutes: best.durationMinutes,
                  });
                }
              } catch (err) {
                if ((err as Error).message === 'rate_limited') {
                  batchThrottled = true;
                }
              }
            })
          );

          if (ctrl.signal.aborted) return;
          setAnchorTimes([...resolvedAnchors]);

          if (batchThrottled) {
            rateLimitHits += 1;
            if (rateLimitHits >= 2) {
              abortedForRateLimit = true;
              break;
            }
            await new Promise((r) => setTimeout(r, 1600));
          } else {
            await new Promise((r) => setTimeout(r, 180));
          }
        }
      }

      // Phase B: Resolve all ski area hubs nearest-first with polite pauses & 429 circuit breaker
      let completed = 0;
      for (let i = 0; i < sortedHubs.length; i += concurrency) {
        if (ctrl.signal.aborted) return;
        if (abortedForRateLimit) {
          const remainingResults: Record<string, TransitEstimate> = {};
          for (let j = i; j < sortedHubs.length; j++) {
            remainingResults[sortedHubs[j].id] = {
              status: 'error',
              connections: [],
              bestDurationMin: null,
              bestTransfers: null,
              errorMsg: 'rate_limited',
            };
          }
          setTransitMap((prev) => ({...prev, ...remainingResults}));
          setTransitProgress({
            done: sortedHubs.length,
            total: sortedHubs.length,
            loading: false,
          });
          return;
        }

        const batch = sortedHubs.slice(i, i + concurrency);
        const batchResults: Record<string, TransitEstimate> = {};
        let batchThrottled = false;

        await Promise.all(
          batch.map(async (hub) => {
            try {
              const conns = await fetchTransitConnections(
                origin.name,
                hub.transitStop,
                departureDate,
                departureTime,
                ctrl.signal
              );
              if (conns.length > 0) {
                const best = conns.reduce((p, c) =>
                  c.durationMinutes < p.durationMinutes ? c : p
                );
                batchResults[hub.id] = {
                  status: 'ok',
                  connections: conns,
                  bestDurationMin: best.durationMinutes,
                  bestTransfers: best.transfers,
                  fetchedAt: Date.now(),
                };
              } else {
                batchResults[hub.id] = {
                  status: 'error',
                  connections: [],
                  bestDurationMin: null,
                  bestTransfers: null,
                  errorMsg: 'No connection found',
                };
              }
            } catch (err) {
              if ((err as Error).name === 'AbortError') return;
              const msg = (err as Error).message;
              if (msg === 'rate_limited') {
                batchThrottled = true;
              }
              batchResults[hub.id] = {
                status: 'error',
                connections: [],
                bestDurationMin: null,
                bestTransfers: null,
                errorMsg: msg,
              };
            } finally {
              completed += 1;
            }
          })
        );

        if (ctrl.signal.aborted) return;
        setTransitMap((prev) => ({...prev, ...batchResults}));

        if (batchThrottled) {
          rateLimitHits += 1;
          if (rateLimitHits >= 2) {
            abortedForRateLimit = true;
            if (i + concurrency >= sortedHubs.length) {
              setTransitProgress({
                done: sortedHubs.length,
                total: sortedHubs.length,
                loading: false,
              });
            }
            continue;
          }
          setTransitProgress({
            done: completed,
            total: sortedHubs.length,
            loading: completed < sortedHubs.length,
          });
          await new Promise((r) => setTimeout(r, 1600));
        } else {
          setTransitProgress({
            done: completed,
            total: sortedHubs.length,
            loading: completed < sortedHubs.length,
          });
          await new Promise((r) => setTimeout(r, 180));
        }
      }
    };

    runQueue();

    return () => {
      ctrl.abort();
    };
  }, [origin.name, origin.lat, origin.lng, departureDate, departureTime, transitRetryTick]);

  // If Transit Zones started disabled and the user toggles them on later, populate anchors once
  useEffect(() => {
    if (!showZones || anchorTimes.length > 0 || transitProgress.loading) return;
    let active = true;
    const ctrl = new AbortController();

    (async () => {
      const resolvedAnchors: AnchorSample[] = [];
      for (let i = 0; i < RAIL_ANCHORS.length; i += 2) {
        if (!active || ctrl.signal.aborted) return;
        const batch = RAIL_ANCHORS.slice(i, i + 2);
        let throttled = false;
        await Promise.all(
          batch.map(async (anc) => {
            if (haversineKm(origin.lat, origin.lng, anc.lat, anc.lng) < 2.5) {
              resolvedAnchors.push({lat: anc.lat, lng: anc.lng, minutes: 0});
              return;
            }
            try {
              const conns = await fetchTransitConnections(
                origin.name,
                anc.transitStop,
                departureDate,
                departureTime,
                ctrl.signal
              );
              if (conns.length > 0) {
                const best = conns.reduce((p, c) =>
                  c.durationMinutes < p.durationMinutes ? c : p
                );
                resolvedAnchors.push({
                  lat: anc.lat,
                  lng: anc.lng,
                  minutes: best.durationMinutes,
                });
              }
            } catch (err) {
              if ((err as Error).message === 'rate_limited') throttled = true;
            }
          })
        );
        if (!active) return;
        setAnchorTimes([...resolvedAnchors]);
        if (throttled) break;
        await new Promise((r) => setTimeout(r, 180));
      }
    })();

    return () => {
      active = false;
      ctrl.abort();
    };
  }, [showZones, anchorTimes.length, transitProgress.loading, origin.name, origin.lat, origin.lng, departureDate, departureTime]);

  // 3. Load live OSM trails when a hub is selected
  const loadTrailsForHub = useCallback(async (hub: SkiAreaHub) => {
    if (trailsAbortRef.current) {
      trailsAbortRef.current.abort();
    }
    const ctrl = new AbortController();
    trailsAbortRef.current = ctrl;

    setTrails([]);
    setSelectedTrailId(null);
    setElevation(null);
    setElevationError(null);
    setHoveredPoint(null);
    setTrailsLoading(true);
    setTrailsError(null);

    try {
      const list = await fetchHubTrails(hub, ctrl.signal);
      if (!ctrl.signal.aborted) {
        setTrails(list);
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      if (!ctrl.signal.aborted) {
        setTrailsError('OpenStreetMap Overpass temporarily busy.');
      }
    } finally {
      if (!ctrl.signal.aborted) {
        setTrailsLoading(false);
      }
    }
  }, []);

  const handleSelectHub = useCallback(
    (hubId: string) => {
      const hub = SKI_AREA_HUBS.find((h) => h.id === hubId);
      if (!hub) return;
      setSelectedHubId(hubId);
      setView('map');
      setMobilePanel('map');
      loadTrailsForHub(hub);
    },
    [loadTrailsForHub]
  );

  const handleSelectTrail = useCallback(
    async (trailId: string) => {
      const tr = trails.find((x) => x.id === trailId);
      if (!tr) return;
      setSelectedTrailId(trailId);
      setHoveredPoint(null);
      setElevation(null);
      setElevationError(null);
      if (tr.coords.length < 2) {
        setElevationError('unavailable');
        return;
      }
      setElevationLoading(true);

      try {
        const summary = await fetchTrailElevation(tr.id, tr.coords);
        setElevation(summary);
      } catch {
        setElevationError('unavailable');
      } finally {
        setElevationLoading(false);
      }
    },
    [trails]
  );

  const handleRetrySingleTransit = useCallback(
    async (hub: SkiAreaHub) => {
      setTransitMap((prev) => ({
        ...prev,
        [hub.id]: {
          status: 'loading',
          connections: [],
          bestDurationMin: null,
          bestTransfers: null,
        },
      }));
      try {
        const conns = await fetchTransitConnections(
          origin.name,
          hub.transitStop,
          departureDate,
          departureTime
        );
        if (conns.length > 0) {
          const best = conns.reduce((p, c) =>
            c.durationMinutes < p.durationMinutes ? c : p
          );
          setTransitMap((prev) => ({
            ...prev,
            [hub.id]: {
              status: 'ok',
              connections: conns,
              bestDurationMin: best.durationMinutes,
              bestTransfers: best.transfers,
              fetchedAt: Date.now(),
            },
          }));
        }
      } catch (err) {
        setTransitMap((prev) => ({
          ...prev,
          [hub.id]: {
            status: 'error',
            connections: [],
            bestDurationMin: null,
            bestTransfers: null,
            errorMsg: (err as Error).message,
          },
        }));
      }
    },
    [origin.name, departureDate, departureTime]
  );

  const handleToggleFavorite = useCallback((hubId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(hubId)) next.delete(hubId);
      else next.add(hubId);
      return next;
    });
  }, []);

  const handleUpdateFilters = useCallback((partial: Partial<FilterState>) => {
    setFilters((prev) => ({...prev, ...partial}));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({...INITIAL_FILTERS, statuses: [...ALL_STATUSES]});
  }, []);

  // Derive filtered & sorted areas list
  const rankedAreas = useMemo(() => {
    const q = normalizeSearch(filters.searchText.trim());

    const list = SKI_AREA_HUBS.map((hub) => {
      const transit = transitMap[hub.id];
      const snow = snowMap[hub.id];
      const hubTrails = hub.id === selectedHubId ? trails : undefined;
      const status = inferAreaStatus(snow, hubTrails);
      const openKm =
        hubTrails && hubTrails.some((tr) => tr.osmStatus === 'open')
          ? hubTrails
              .filter((tr) => tr.osmStatus === 'open')
              .reduce((sum, tr) => sum + tr.lengthKm, 0)
          : status === 'likely_closed_no_snow'
            ? 0
            : null;
      return {hub, transit, snow, status, openKm};
    }).filter(({hub, transit, snow, status, openKm}) => {
      if (
        filters.maxTravelMin < 240 &&
        transit?.bestDurationMin !== null &&
        transit?.bestDurationMin !== undefined &&
        transit.bestDurationMin > filters.maxTravelMin
      ) {
        return false;
      }
      if (hub.maxAltM < filters.minAltitudeM) return false;
      if (
        filters.minSnowCm > 0 &&
        (!snow || snow.snowDepthCm < filters.minSnowCm)
      ) {
        return false;
      }
      if (filters.regions.length > 0 && !filters.regions.includes(hub.region)) {
        return false;
      }
      if (!filters.statuses.includes(status)) return false;
      if (
        filters.accessTypes.length > 0 &&
        !filters.accessTypes.includes(hub.accessType)
      ) {
        return false;
      }
      if (filters.favoritesOnly && !favorites.has(hub.id)) return false;
      if (filters.openKmOnly && !(openKm !== null && openKm > 0)) return false;
      if (filters.lessonFilters.length > 0) {
        const flags = getHubLessonFlags(hub.id);
        if (filters.lessonFilters.includes('private') && !flags.privateLessons) return false;
        if (filters.lessonFilters.includes('group') && !flags.groupLessons) return false;
        if (filters.lessonFilters.includes('camps') && !flags.camps) return false;
      }
      if (q) {
        const hay = normalizeSearch(`${hub.name} ${hub.canton} ${hub.transitStop} ${t.regions[hub.region]}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (sortKey) {
        case 'travelTime': {
          const da = a.transit?.bestDurationMin ?? 9999;
          const db = b.transit?.bestDurationMin ?? 9999;
          return da - db;
        }
        case 'snowDepth':
          return (b.snow?.snowDepthCm ?? -1) - (a.snow?.snowDepthCm ?? -1);
        case 'altitude':
          return b.hub.maxAltM - a.hub.maxAltM;
        case 'totalKm':
          return b.hub.catalogTotalKm - a.hub.catalogTotalKm;
        case 'openKm':
          return (b.openKm ?? -1) - (a.openKm ?? -1);
        default:
          return 0;
      }
    });

    return list;
  }, [filters, transitMap, snowMap, selectedHubId, trails, favorites, sortKey, t]);

  const visibleHubIds = useMemo(
    () => new Set(rankedAreas.map((r) => r.hub.id)),
    [rankedAreas]
  );

  // Filter trails inside the selected hub by difficulty / style / lit if selected
  const filteredTrails = useMemo(() => {
    return trails.filter((tr) => {
      if (
        filters.difficulties.length > 0 &&
        !filters.difficulties.includes(tr.difficulty)
      ) {
        return false;
      }
      if (filters.litOnly && !tr.lit) return false;
      return true;
    });
  }, [trails, filters.difficulties, filters.litOnly]);

  const selectedHub = useMemo(
    () => SKI_AREA_HUBS.find((h) => h.id === selectedHubId) ?? null,
    [selectedHubId]
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="h-12 px-3 sm:px-4 lg:px-5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-2 sm:gap-6 shrink-0 z-[500]">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setView('map');
            setSelectedHubId(null);
            setTrails([]);
            setResetSignal((n) => n + 1);
          }}
          className="font-display text-sm sm:text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          NordicAtlas CH
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium h-full">
          {(
            [
              ['map', t.navMap],
              ['areas', t.navAreas],
              ['guide', t.navGuide],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`h-full border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === id
                  ? 'border-[#1E40AF] text-[#1E40AF]'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Compact EN | DE | FR | IT selector + GitHub repo icon */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md shrink-0"
            role="group"
            aria-label={t.languageLabel}
          >
            {LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-1.5 sm:px-2 py-1 text-[11px] font-semibold uppercase rounded transition-colors cursor-pointer whitespace-nowrap ${
                  lang === code
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <a
            href="https://github.com/rosonaeldred/nordic_ski_atlas_ch"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.githubAriaLabel}
            title={t.githubTitle}
            className="p-1.5 rounded-md text-[#334155] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      {view === 'map' && (
        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
          {/* Mobile List / Map Switcher + Always-Visible Origin Input on narrow viewports */}
          <div className="lg:hidden bg-white border-b border-[#E2E8F0] shrink-0">
            <div className="flex border-b border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setMobilePanel('map')}
                className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                  mobilePanel === 'map'
                    ? 'text-[#1E40AF] border-b-2 border-[#1E40AF]'
                    : 'text-[#475569]'
                }`}
              >
                {t.navMap}
              </button>
              <button
                type="button"
                onClick={() => setMobilePanel('list')}
                className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                  mobilePanel === 'list'
                    ? 'text-[#1E40AF] border-b-2 border-[#1E40AF]'
                    : 'text-[#475569]'
                }`}
              >
                {t.mapFiltersTab(rankedAreas.length)}
              </button>
            </div>
            {mobilePanel === 'map' && (
              <div className="px-3 py-2 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <OriginSearchInput
                    t={t}
                    valueName={origin.name}
                    lat={origin.lat}
                    lng={origin.lng}
                    label={t.fromLabel}
                    placeholder={t.fromPlaceholder}
                    compact
                    onSelect={setOrigin}
                    skiAreaHubs={SKI_AREA_HUBS}
                    onSelectArea={handleSelectHub}
                  />
                  <AreaSearchInput
                    t={t}
                    value={filters.searchText}
                    onChange={(value) => handleUpdateFilters({searchText: value})}
                    hubs={SKI_AREA_HUBS}
                    onSelectHub={handleSelectHub}
                    label={t.colArea}
                    placeholder={t.tableSearchPlaceholder}
                    compact
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-[#475569] whitespace-nowrap">
                    {t.maxTransitLabel}
                  </span>
                  <input
                    type="range"
                    min={30}
                    max={240}
                    step={15}
                    value={filters.maxTravelMin}
                    onChange={(e) =>
                      handleUpdateFilters({maxTravelMin: Number(e.target.value)})
                    }
                    aria-label={t.maxTransitLabel}
                    className="alpine-slider flex-1 min-w-[68px]"
                    style={{
                      background:
                        'linear-gradient(to right, #1E40AF 0%, #0284C7 30%, #EAB308 58%, #7E22CE 82%, #64748B 100%)',
                    }}
                  />
                  <span className="text-[11px] font-mono-tabular font-semibold text-[#0F172A] whitespace-nowrap w-[44px] text-right">
                    {filters.maxTravelMin >= 240 ? t.maxTransitAllShort : formatDuration(filters.maxTravelMin)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Left Filter & Ski Areas Rail */}
          <div
            className={`${
              mobilePanel === 'list' ? 'flex flex-1 min-h-0' : 'hidden'
            } lg:flex lg:flex-none lg:h-full overflow-hidden`}
          >
            <FilterSidebar
              t={t}
              origin={origin}
              departureDate={departureDate}
              departureTime={departureTime}
              filters={filters}
              sortKey={sortKey}
              rankedAreas={rankedAreas}
              allHubs={SKI_AREA_HUBS}
              selectedHubId={selectedHubId}
              favorites={favorites}
              transitProgress={transitProgress}
              onChangeOrigin={setOrigin}
              onChangeDepartureDate={setDepartureDate}
              onChangeDepartureTime={setDepartureTime}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              onChangeSortKey={setSortKey}
              onSelectHub={handleSelectHub}
              onToggleFavorite={handleToggleFavorite}
              onRetryTransit={() => setTransitRetryTick((n) => n + 1)}
            />
          </div>

          {/* Swisstopo Interactive Map */}
          <div
            className={`${
              mobilePanel === 'map' ? 'flex flex-1' : 'hidden'
            } lg:flex lg:flex-1 h-full relative overflow-hidden`}
          >
            <SwisstopoMap
              t={t}
              hubs={SKI_AREA_HUBS}
              visibleHubIds={visibleHubIds}
              origin={origin}
              transitMap={transitMap}
              anchorTimes={anchorTimes}
              snowMap={snowMap}
              selectedHubId={selectedHubId}
              trails={filteredTrails}
              selectedTrailId={selectedTrailId}
              hoveredPoint={hoveredPoint}
              showZones={showZones}
              showSlope={showSlope}
              maxTravelMin={filters.maxTravelMin}
              onSelectHub={handleSelectHub}
              onSelectTrail={handleSelectTrail}
              onToggleZones={setShowZones}
              onToggleSlope={() => setShowSlope((v) => !v)}
              resetSignal={resetSignal}
            />

            {/* Right Slide-Over Area Detail Drawer */}
            {selectedHub && (
              <div className="absolute inset-0 lg:static lg:inset-auto z-[490] flex lg:h-full">
                <AreaDetailDrawer
                  t={t}
                  lang={lang}
                  hub={selectedHub}
                  transit={transitMap[selectedHub.id]}
                  snow={snowMap[selectedHub.id]}
                  trails={filteredTrails}
                  trailsLoading={trailsLoading}
                  trailsError={trailsError}
                  selectedTrailId={selectedTrailId}
                  elevation={elevation}
                  elevationLoading={elevationLoading}
                  elevationError={elevationError}
                  isFavorite={favorites.has(selectedHub.id)}
                  onClose={() => {
                    setSelectedHubId(null);
                    setTrails([]);
                    setSelectedTrailId(null);
                    setHoveredPoint(null);
                  }}
                  onToggleFavorite={() => handleToggleFavorite(selectedHub.id)}
                  onRetryTrails={() => loadTrailsForHub(selectedHub)}
                  onRetryTransit={() => handleRetrySingleTransit(selectedHub)}
                  onSelectTrail={handleSelectTrail}
                  onHoverElevationPoint={setHoveredPoint}
                />
              </div>
            )}
          </div>
        </main>
      )}

      {view === 'areas' && (
        <AreasTableView
          t={t}
          origin={origin}
          filters={filters}
          areas={rankedAreas}
          sortKey={sortKey}
          favorites={favorites}
          onChangeOrigin={setOrigin}
          onUpdateFilters={handleUpdateFilters}
          onResetFilters={handleResetFilters}
          onChangeSortKey={setSortKey}
          onOpenOnMap={handleSelectHub}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {view === 'guide' && <DataGuideView t={t} />}
    </div>
  );
}

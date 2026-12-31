import {useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Search,
  Star,
  TramFront,
  X,
} from 'lucide-react';
import type {
  AccessType,
  DerivedStatus,
  FilterState,
  RegionKey,
  SkiAreaHub,
  SnowEstimate,
  SortKey,
  TrailDifficulty,
  TransitEstimate,
  TransitLocation,
} from '../types';
import type {Translations} from '../i18n/translations';
import {searchSwissStations} from '../services/transitApi';
import {
  formatAltitudeBand,
  formatDuration,
  formatTransfers,
  getTransitColor,
  inferAreaStatus,
} from '../utils/format';

interface RankedArea {
  hub: SkiAreaHub;
  transit?: TransitEstimate;
  snow?: SnowEstimate;
  status: DerivedStatus;
  openKm: number | null;
}

interface FilterSidebarProps {
  t: Translations;
  origin: {id: string | null; name: string; lat: number; lng: number};
  departureDate: string;
  departureTime: string;
  filters: FilterState;
  sortKey: SortKey;
  rankedAreas: RankedArea[];
  selectedHubId: string | null;
  favorites: Set<string>;
  transitProgress: {done: number; total: number; loading: boolean};
  onChangeOrigin: (origin: {id: string | null; name: string; lat: number; lng: number}) => void;
  onChangeDepartureDate: (date: string) => void;
  onChangeDepartureTime: (time: string) => void;
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onChangeSortKey: (key: SortKey) => void;
  onSelectHub: (hubId: string) => void;
  onToggleFavorite: (hubId: string) => void;
  onRetryTransit: () => void;
}

const REGION_KEYS: RegionKey[] = [
  'jura_romandie',
  'central_bern',
  'valais',
  'graubuenden_engadin',
  'ticino',
  'eastern_ch',
];

const STATUS_KEYS: DerivedStatus[] = [
  'open',
  'likely_closed_no_snow',
  'no_report',
  'closed',
];

const DIFF_KEYS: TrailDifficulty[] = ['easy', 'medium', 'hard', 'unknown'];

const DIFF_SWATCH: Record<TrailDifficulty, string> = {
  easy: '#2563EB',
  medium: '#DC2626',
  hard: '#111827',
  unknown: '#94A3B8',
};

const ALT_PRESETS = [400, 1000, 1200, 1500, 1800];

export function FilterSidebar({
  t,
  origin,
  departureDate,
  departureTime,
  filters,
  sortKey,
  rankedAreas,
  selectedHubId,
  favorites,
  transitProgress,
  onChangeOrigin,
  onChangeDepartureDate,
  onChangeDepartureTime,
  onUpdateFilters,
  onResetFilters,
  onChangeSortKey,
  onSelectHub,
  onToggleFavorite,
  onRetryTransit,
}: FilterSidebarProps) {
  const [originQuery, setOriginQuery] = useState(origin.name);
  const [suggestions, setSuggestions] = useState<TransitLocation[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOriginQuery(origin.name);
  }, [origin.name]);

  // Close suggestions on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setShowSuggest(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Debounced station autocomplete against transport.opendata.ch
  useEffect(() => {
    if (!showSuggest) return;
    const trimmed = originQuery.trim();
    if (trimmed.length < 2 || trimmed === origin.name) {
      setSuggestions([]);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestLoading(true);
      try {
        const list = await searchSwissStations(trimmed, ctrl.signal);
        setSuggestions(list);
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestLoading(false);
      }
    }, 260);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [originQuery, origin.name, showSuggest]);

  const toggleInArray = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handlePickStation = (st: TransitLocation) => {
    const lat = st.coordinate?.x ?? origin.lat;
    const lng = st.coordinate?.y ?? origin.lng;
    setOriginQuery(st.name);
    setShowSuggest(false);
    setSuggestions([]);
    onChangeOrigin({id: st.id, name: st.name, lat, lng});
  };

  const hasActiveFilters =
    filters.maxTravelMin < 240 ||
    filters.minAltitudeM > 400 ||
    filters.minSnowCm > 0 ||
    filters.regions.length > 0 ||
    filters.statuses.length < STATUS_KEYS.length ||
    filters.accessTypes.length > 0 ||
    filters.difficulties.length > 0 ||
    filters.lessonFilters.length > 0 ||
    filters.favoritesOnly ||
    filters.litOnly;

  const accessMode: 'all' | AccessType =
    filters.accessTypes.length === 1 ? filters.accessTypes[0] : 'all';

  return (
    <aside className="w-full lg:w-[350px] lg:shrink-0 h-full bg-white border-r border-[#E2E8F0] flex flex-col overflow-hidden">
      {/* Top Origin & Core Sliders */}
      <div className="p-4 border-b border-[#E2E8F0] space-y-3 shrink-0">
        {/* Origin station autocomplete */}
        <div ref={boxRef} className="relative">
          <label className="block text-[11px] font-medium text-[#475569] mb-1">
            {t.fromLabel}
          </label>
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={originQuery}
              onFocus={() => setShowSuggest(true)}
              onChange={(e) => {
                setOriginQuery(e.target.value);
                setShowSuggest(true);
              }}
              placeholder={t.fromPlaceholder}
              className="w-full pl-8 pr-7 py-1.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]/30 focus:border-[#0B5CAD]"
            />
            {originQuery && (
              <button
                type="button"
                onClick={() => {
                  setOriginQuery('');
                  setShowSuggest(true);
                }}
                aria-label="Clear origin"
                className="absolute right-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {showSuggest && (suggestions.length > 0 || suggestLoading) && (
            <div className="absolute left-0 right-0 top-full mt-1 z-[600] bg-white border border-[#CBD5E1] rounded-md shadow-lg max-h-56 overflow-y-auto thin-scroll">
              {suggestLoading && suggestions.length === 0 && (
                <div className="px-3 py-2 text-xs text-[#64748B]">Searching stations...</div>
              )}
              {suggestions.map((st, idx) => (
                <button
                  key={`${st.id ?? st.name}-${idx}`}
                  type="button"
                  onClick={() => handlePickStation(st)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#F1F5F9] text-[#0F172A] flex items-center justify-between gap-2 cursor-pointer border-b last:border-b-0 border-[#F1F5F9]"
                >
                  <span className="truncate font-medium">{st.name}</span>
                  <span className="text-[10px] text-[#64748B] shrink-0">SBB / ÖPNV</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Departure Date & Time */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#475569] mb-1">
              {t.departureLabel}
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => onChangeDepartureDate(e.target.value)}
              className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0B5CAD]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#475569] mb-1">&nbsp;</label>
            <input
              type="time"
              value={departureTime}
              onChange={(e) => onChangeDepartureTime(e.target.value)}
              className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0B5CAD]"
            />
          </div>
        </div>

        {/* Max public transit (ÖPNV) slider */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-medium text-[#334155]">{t.maxTransitLabel}</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              {filters.maxTravelMin >= 240 ? '4h+ (All)' : formatDuration(filters.maxTravelMin)}
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={240}
            step={15}
            value={filters.maxTravelMin}
            onChange={(e) => onUpdateFilters({maxTravelMin: Number(e.target.value)})}
            className="alpine-slider w-full"
            style={{
              background:
                'linear-gradient(to right, #0F766E 0%, #15803D 35%, #B45309 65%, #C2410C 85%, #CBD5E1 100%)',
            }}
          />
        </div>

        {/* Minimum Altitude slider + quick presets */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-medium text-[#334155]">{t.minAltitudeLabel}</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              {filters.minAltitudeM <= 400 ? 'All' : `≥ ${filters.minAltitudeM} m`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {ALT_PRESETS.map((alt) => {
              const active = filters.minAltitudeM === alt;
              return (
                <button
                  key={alt}
                  type="button"
                  onClick={() => onUpdateFilters({minAltitudeM: alt})}
                  className={`flex-1 py-1 text-[11px] font-mono-tabular rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B5CAD] border-[#0B5CAD] text-white font-medium'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
                  }`}
                >
                  {alt === 400 ? 'All' : `${alt}m`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status & Access quick toggles */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md flex-1">
            {(['all', 'direct_transit', 'lift_required'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    accessTypes: mode === 'all' ? [] : [mode],
                  })
                }
                className={`flex-1 py-1 px-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  accessMode === mode
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {mode === 'all'
                  ? t.allAccess
                  : mode === 'direct_transit'
                    ? 'Direct'
                    : 'Lift'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#0B5CAD] hover:bg-[#EFF6FF] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{moreOpen ? t.showLessFilters : t.showMoreFilters}</span>
            {moreOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Expandable Secondary Filters */}
        {moreOpen && (
          <div className="pt-2.5 border-t border-[#E2E8F0] space-y-3 text-xs">
            {/* Status filter */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.statusLabel}
              </div>
              <div className="flex flex-wrap gap-1">
                {STATUS_KEYS.map((st) => {
                  const active = filters.statuses.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          statuses: toggleInArray(filters.statuses, st),
                        })
                      }
                      className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0F172A] border-[#0F172A] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#64748B]'
                      }`}
                    >
                      {t.statuses[st]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Min Snow Depth */}
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-[#475569]">{t.minSnowLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {filters.minSnowCm === 0 ? 'All' : `≥ ${filters.minSnowCm} cm`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={filters.minSnowCm}
                onChange={(e) => onUpdateFilters({minSnowCm: Number(e.target.value)})}
                className="alpine-slider w-full bg-[#E2E8F0]"
              />
            </div>

            {/* Region */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.regionLabel}
              </div>
              <select
                value={filters.regions[0] ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    regions: e.target.value ? [e.target.value as RegionKey] : [],
                  })
                }
                className="w-full px-2 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A]"
              >
                <option value="">{t.allRegions}</option>
                {REGION_KEYS.map((rk) => (
                  <option key={rk} value={rk}>
                    {t.regions[rk]}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty & Favorites */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {DIFF_KEYS.map((dk) => {
                  const active = filters.difficulties.includes(dk);
                  return (
                    <button
                      key={dk}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          difficulties: toggleInArray(filters.difficulties, dk),
                        })
                      }
                      title={t.difficulties[dk]}
                      className={`inline-flex items-center gap-1 px-1.5 py-1 text-[10px] rounded border cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#0B5CAD] text-[#0B5CAD] font-medium'
                          : 'bg-white border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{backgroundColor: DIFF_SWATCH[dk]}}
                      />
                    </button>
                  );
                })}
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.favoritesOnly}
                  onChange={(e) => onUpdateFilters({favoritesOnly: e.target.checked})}
                  className="accent-[#0B5CAD]"
                />
                <span>{t.favoritesOnly}</span>
              </label>
            </div>

            {/* Lessons & Camps static filter */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.lessonsHeading}
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['private', t.lessonPrivate],
                    ['group', t.lessonGroup],
                    ['camps', t.lessonCamps],
                  ] as const
                ).map(([key, label]) => {
                  const active = filters.lessonFilters.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          lessonFilters: toggleInArray(filters.lessonFilters, key),
                        })
                      }
                      className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0B5CAD] border-[#0B5CAD] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#64748B]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Active reset + transit wave progress */}
        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
          <span>
            {transitProgress.loading
              ? t.loadingTransitCount(transitProgress.done, transitProgress.total)
              : `${t.sportTerm} · ${origin.name}`}
          </span>
          <div className="flex items-center gap-2">
            {transitProgress.done < transitProgress.total && !transitProgress.loading && (
              <button
                type="button"
                onClick={onRetryTransit}
                className="text-[#0B5CAD] hover:underline cursor-pointer"
              >
                Retry ÖPNV
              </button>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-[#0B5CAD] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.clearFilters}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ski areas (N) header + sort dropdown */}
      <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-xs font-semibold text-[#0F172A] whitespace-nowrap">
          {t.skiAreasHeading(rankedAreas.length)}
        </h2>
        <select
          value={sortKey}
          onChange={(e) => onChangeSortKey(e.target.value as SortKey)}
          aria-label={t.sortBy}
          className="text-[11px] font-medium text-[#334155] bg-transparent border border-[#CBD5E1] rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:border-[#0B5CAD]"
        >
          <option value="travelTime">{t.sortTravelTime}</option>
          <option value="snowDepth">{t.sortSnowDepth}</option>
          <option value="altitude">{t.sortAltitude}</option>
          <option value="totalKm">{t.sortTotalKm}</option>
          <option value="openKm">{t.sortOpenKm}</option>
        </select>
      </div>

      {/* Scrollable Ski Areas List — 5 core metrics clearly shown on every row */}
      <div className="flex-1 overflow-y-auto thin-scroll divide-y divide-[#F1F5F9]">
        {rankedAreas.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            <p className="text-sm text-[#475569]">{t.noAreasMatch}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#0B5CAD] rounded-md hover:bg-[#094A8C] cursor-pointer"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          rankedAreas.map(({hub, transit, snow, status, openKm}) => {
            const isSelected = hub.id === selectedHubId;
            const isFav = favorites.has(hub.id);
            const dur = transit?.bestDurationMin ?? null;
            const transfersText = formatTransfers(transit?.bestTransfers, t);
            const timeColor = getTransitColor(dur);
            const openText =
              openKm !== null
                ? `${openKm.toFixed(0)} km ${t.openKmShort}`
                : status === 'likely_closed_no_snow'
                  ? `0 km`
                  : '—';
            const snowText = snow ? `${snow.snowDepthCm} cm` : '—';

            return (
              <div
                key={hub.id}
                onClick={() => onSelectHub(hub.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHub(hub.id);
                  }
                }}
                className={`px-4 py-3 cursor-pointer transition-colors ${
                  isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                {/* Row 1: Name + Canton + Favorite star + ÖPNV duration & transfers */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {hub.name}
                      </span>
                      <span className="text-[11px] text-[#64748B] shrink-0">
                        {hub.canton}
                      </span>
                      {hub.accessType !== 'direct_transit' && (
                        <TramFront
                          className="w-3.5 h-3.5 text-[#475569] shrink-0"
                          aria-label={t.accessTypes[hub.accessType]}
                        />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div
                        className="text-[12px] font-mono-tabular font-semibold leading-tight"
                        style={{color: timeColor}}
                      >
                        {dur !== null
                          ? formatDuration(dur)
                          : transit?.status === 'loading'
                            ? '···'
                            : '—'}
                      </div>
                      {transfersText && (
                        <div className="text-[10px] text-[#64748B] leading-tight">
                          {transfersText}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(hub.id);
                      }}
                      aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                      className="p-0.5 text-[#CBD5E1] hover:text-[#D97706] cursor-pointer"
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={isFav ? '#D97706' : 'none'}
                        stroke={isFav ? '#D97706' : 'currentColor'}
                      />
                    </button>
                  </div>
                </div>

                {/* Row 2: Unboxed 5 core metrics (open km · total km · snow est · altitude · status) */}
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#475569] font-mono-tabular">
                  <span
                    className={
                      status === 'likely_closed_no_snow'
                        ? 'text-[#B45309] font-medium'
                        : status === 'open'
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#64748B]'
                    }
                  >
                    {openText} / {hub.catalogTotalKm} km
                  </span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                  <span>{snowText} {t.snowModelShort}</span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                  <span>{formatAltitudeBand(hub.minAltM, hub.maxAltM)}</span>
                </div>

                {/* Quiet inline note only when inferred closed or lift required */}
                {(status === 'likely_closed_no_snow' ||
                  hub.accessType === 'lift_required') && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px]">
                    {status === 'likely_closed_no_snow' && (
                      <span className="text-[#B45309] font-medium">
                        {t.statuses.likely_closed_no_snow}
                        {hub.hasSnowmaking ? ' · snowmaking*' : ''}
                      </span>
                    )}
                    {hub.accessType === 'lift_required' && (
                      <span className="text-[#475569]">
                        {t.accessTypes.lift_required}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

export {inferAreaStatus};

import {useEffect, useRef} from 'react';
import L from 'leaflet';
import type {
  DerivedStatus,
  ElevationPoint,
  SkiAreaHub,
  SnowEstimate,
  TrailSegment,
  TransitEstimate,
} from '../types';
import {SWITZERLAND_BORDER} from '../data/switzerlandBorder';
import type {Translations} from '../i18n/translations';
import {
  computeTrailStatus,
  formatDuration,
  getTransitColor,
  getTransitTextColor,
  getTransitZoneRgba,
  inferAreaStatus,
} from '../utils/format';

interface ZoneSample {
  lat: number;
  lng: number;
  minutes: number;
}

interface SwisstopoMapProps {
  t: Translations;
  hubs: SkiAreaHub[];
  visibleHubIds: Set<string>;
  origin: {name: string; lat: number; lng: number};
  transitMap: Record<string, TransitEstimate>;
  anchorTimes: ZoneSample[];
  snowMap: Record<string, SnowEstimate>;
  selectedHubId: string | null;
  trails: TrailSegment[];
  selectedTrailId: string | null;
  hoveredPoint: ElevationPoint | null;
  showZones: boolean;
  showSlope: boolean;
  maxTravelMin: number;
  onSelectHub: (hubId: string) => void;
  onSelectTrail: (trailId: string) => void;
  onToggleZones: (show: boolean) => void;
  onToggleSlope: () => void;
  resetSignal: number;
}

const SWISSTOPO_GREY =
  'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg';
const SWISSTOPO_SLOPE =
  'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.hangneigung-ueber_30/default/current/3857/{z}/{x}/{y}.png';

// Colorblind-safe alpine trail difficulty colors (blue / Okabe-Ito vermilion / black / slate)
const DIFF_COLORS: Record<TrailSegment['difficulty'], string> = {
  easy: '#1D4ED8',
  medium: '#D55E00',
  hard: '#111827',
  unknown: '#64748B',
};

const CABLEWAY_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M2 8l20-4"/><path d="M12 6v5"/><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M6 15h12"/></svg>`;

function isValidLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Custom HTML5 Canvas overlay drawing Chronotrains-style organic isochrone contours
 * clipped strictly to the Swiss border polygon using real resolved ÖPNV station durations
 * and a colorblind-safe blue → sky → gold → purple sequential scale.
 */
function drawTransitZonesCanvas(
  canvas: HTMLCanvasElement,
  map: L.Map,
  samples: ZoneSample[],
  maxTravelMin: number
) {
  const size = map.getSize();
  if (
    !size ||
    !Number.isFinite(size.x) ||
    !Number.isFinite(size.y) ||
    size.x <= 0 ||
    size.y <= 0
  ) {
    return;
  }
  const zoom = map.getZoom();
  if (!Number.isFinite(zoom)) return;
  canvas.width = size.x;
  canvas.height = size.y;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size.x, size.y);

  // Fade zones out cleanly when zoomed into a local valley so trails stay crisp
  if (samples.length < 3 || zoom >= 12) return;
  const zoomFade = zoom <= 9 ? 1 : Math.max(0.18, 1 - (zoom - 9) * 0.28);

  const step = 4;
  const gw = Math.ceil(size.x / step);
  const gh = Math.ceil(size.y / step);
  if (gw <= 0 || gh <= 0) return;

  ctx.save();
  ctx.beginPath();
  SWITZERLAND_BORDER.forEach(([lat, lng], i) => {
    const pt = map.latLngToContainerPoint([lat, lng]);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.clip();

  const samplePts = samples
    .filter((s) => isValidLatLng(s.lat, s.lng) && Number.isFinite(s.minutes))
    .map((s) => {
      const pt = map.latLngToContainerPoint([s.lat, s.lng]);
      return {x: pt.x, y: pt.y, min: s.minutes};
    })
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));

  const off = document.createElement('canvas');
  off.width = gw;
  off.height = gh;
  const octx = off.getContext('2d');
  if (!octx) {
    ctx.restore();
    return;
  }

  const img = octx.createImageData(gw, gh);
  const data = img.data;
  const power = 2.6;
  const bandAt = (m: number) => {
    if (m <= 45) return 0;
    if (m <= 90) return 1;
    if (m <= 135) return 2;
    if (m <= 180) return 3;
    return 4;
  };

  const gridBand = new Uint8Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const py = gy * step + step * 0.5;
    for (let gx = 0; gx < gw; gx++) {
      const px = gx * step + step * 0.5;
      let num = 0;
      let den = 0;
      let exact = false;
      let exactMin = 0;

      for (let k = 0; k < samplePts.length; k++) {
        const sp = samplePts[k];
        const dx = px - sp.x;
        const dy = py - sp.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 9) {
          exact = true;
          exactMin = sp.min;
          break;
        }
        const w = 1 / Math.pow(d2, power * 0.5);
        num += w * sp.min;
        den += w;
      }

      const est = exact ? exactMin : den > 0 ? num / den : 999;
      const b = bandAt(est);
      gridBand[gy * gw + gx] = b;

      const idx = (gy * gw + gx) * 4;
      const overCap = est > maxTravelMin + 15;
      const [r, g, bl, a] = getTransitZoneRgba(est);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = bl;
      data[idx + 3] = Math.round(a * zoomFade * (overCap ? 0.3 : 1));
    }
  }

  // Crisp subtle contour lines between travel-time bands
  for (let gy = 1; gy < gh - 1; gy++) {
    for (let gx = 1; gx < gw - 1; gx++) {
      const cur = gridBand[gy * gw + gx];
      if (
        cur !== gridBand[gy * gw + gx + 1] ||
        cur !== gridBand[(gy + 1) * gw + gx]
      ) {
        const idx = (gy * gw + gx) * 4;
        data[idx] = Math.max(0, data[idx] - 36);
        data[idx + 1] = Math.max(0, data[idx + 1] - 36);
        data[idx + 2] = Math.max(0, data[idx + 2] - 36);
        data[idx + 3] = Math.min(200, Math.round(data[idx + 3] + 55 * zoomFade));
      }
    }
  }

  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, 0, 0, size.x, size.y);
  ctx.restore();
}

export function SwisstopoMap({
  t,
  hubs,
  visibleHubIds,
  origin,
  transitMap,
  anchorTimes,
  snowMap,
  selectedHubId,
  trails,
  selectedTrailId,
  hoveredPoint,
  showZones,
  showSlope,
  maxTravelMin,
  onSelectHub,
  onSelectTrail,
  onToggleZones,
  onToggleSlope,
  resetSignal,
}: SwisstopoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const slopeTileRef = useRef<L.TileLayer | null>(null);
  const zoneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const trailsLayerRef = useRef<L.LayerGroup | null>(null);
  const originMarkerRef = useRef<L.CircleMarker | null>(null);
  const hoverDotRef = useRef<L.CircleMarker | null>(null);
  const drawnCenterRef = useRef<L.LatLng | null>(null);
  const drawnCenterPtRef = useRef<L.Point | null>(null);

  const zoneDataRef = useRef({
    showZones,
    anchorTimes,
    hubs,
    transitMap,
    origin,
    maxTravelMin,
  });
  zoneDataRef.current = {
    showZones,
    anchorTimes,
    hubs,
    transitMap,
    origin,
    maxTravelMin,
  };

  const redrawZones = () => {
    const map = mapRef.current;
    const canvas = zoneCanvasRef.current;
    if (!map || !canvas) return;
    const size = map.getSize();
    if (size.x <= 0 || size.y <= 0) return;
    const zd = zoneDataRef.current;
    if (!zd.showZones) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const samples: ZoneSample[] = [
      {lat: zd.origin.lat, lng: zd.origin.lng, minutes: 0},
      ...zd.anchorTimes,
    ];
    zd.hubs.forEach((h) => {
      const tr = zd.transitMap[h.id];
      if (tr && tr.status === 'ok' && tr.bestDurationMin !== null) {
        samples.push({lat: h.lat, lng: h.lng, minutes: tr.bestDurationMin});
      }
    });
    drawTransitZonesCanvas(canvas, map, samples, zd.maxTravelMin);
    canvas.style.transform = '';
    canvas.style.opacity = '1';
    const center = map.getCenter();
    if (isValidLatLng(center.lat, center.lng)) {
      const pt = map.latLngToContainerPoint(center);
      if (Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
        drawnCenterRef.current = center;
        drawnCenterPtRef.current = pt;
      }
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [46.8182, 8.2275],
      zoom: 8,
      minZoom: 7,
      maxZoom: 16,
      zoomControl: false,
      maxBounds: [
        [45.3, 5.4],
        [48.2, 11.1],
      ],
      maxBoundsViscosity: 0.85,
    });

    L.control.zoom({position: 'topright'}).addTo(map);

    L.tileLayer(SWISSTOPO_GREY, {
      attribution:
        '&copy; <a href="https://www.swisstopo.ch" target="_blank" rel="noopener noreferrer">swisstopo</a> · &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> (ODbL) · <a href="https://transport.opendata.ch" target="_blank" rel="noopener noreferrer">transport.opendata.ch</a> · <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">Open-Meteo</a> (CC BY 4.0)',
      maxZoom: 18,
    }).addTo(map);

    trailsLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on('move', () => {
      const canvas = zoneCanvasRef.current;
      const anchor = drawnCenterRef.current;
      const originPt = drawnCenterPtRef.current;
      if (!canvas || !anchor || !originPt || !isValidLatLng(anchor.lat, anchor.lng)) return;
      const nowPt = map.latLngToContainerPoint(anchor);
      if (!Number.isFinite(nowPt.x) || !Number.isFinite(nowPt.y)) return;
      const dx = Math.round(nowPt.x - originPt.x);
      const dy = Math.round(nowPt.y - originPt.y);
      canvas.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });

    map.on('zoomstart', () => {
      const canvas = zoneCanvasRef.current;
      if (canvas) canvas.style.opacity = '0';
    });

    map.on('moveend zoomend resize', () => {
      redrawZones();
    });

    const el = containerRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined' && el
        ? new ResizeObserver(() => {
            if (el.clientWidth <= 0 || el.clientHeight <= 0) {
              map.stop();
              return;
            }
            map.invalidateSize({animate: false});
          })
        : null;
    if (ro && el) ro.observe(el);

    return () => {
      ro?.disconnect();
      map.stop();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (resetSignal > 0 && map) {
      map.invalidateSize({animate: false});
      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        map.stop();
        map.setView([46.8182, 8.2275], 8, {animate: true});
      }
    }
  }, [resetSignal]);

  // Reflow Leaflet cleanly when selection drawer opens/closes
  useEffect(() => {
    const id = window.setTimeout(() => {
      const map = mapRef.current;
      const el = containerRef.current;
      if (!map || !el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
      map.invalidateSize({animate: false});
      redrawZones();
    }, 60);
    return () => window.clearTimeout(id);
  }, [selectedHubId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (showSlope) {
      if (!slopeTileRef.current) {
        slopeTileRef.current = L.tileLayer(SWISSTOPO_SLOPE, {
          opacity: 0.45,
          maxZoom: 18,
        }).addTo(map);
      }
    } else if (slopeTileRef.current) {
      map.removeLayer(slopeTileRef.current);
      slopeTileRef.current = null;
    }
  }, [showSlope]);

  useEffect(() => {
    redrawZones();
  }, [showZones, anchorTimes, transitMap, origin, maxTravelMin]);

  // Render origin marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (originMarkerRef.current) {
      map.removeLayer(originMarkerRef.current);
      originMarkerRef.current = null;
    }
    if (!isValidLatLng(origin.lat, origin.lng)) return;
    const marker = L.circleMarker([origin.lat, origin.lng], {
      radius: 7,
      fillColor: '#0F172A',
      fillOpacity: 1,
      color: '#FFFFFF',
      weight: 2.5,
      interactive: true,
    }).bindTooltip(origin.name, {
      direction: 'top',
      offset: [0, -8],
      className: 'nordic-trail-tooltip',
    });
    marker.addTo(map);
    originMarkerRef.current = marker;
  }, [origin]);

  // Render colorblind-safe transit duration markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    hubs.forEach((hub) => {
      const visible = visibleHubIds.has(hub.id);
      const selected = hub.id === selectedHubId;
      if ((!visible && !selected) || !isValidLatLng(hub.lat, hub.lng)) return;

      const tr = transitMap[hub.id];
      const snow = snowMap[hub.id];
      const status: DerivedStatus = inferAreaStatus(snow, selected ? trails : undefined);
      const dur = tr?.bestDurationMin ?? null;
      const bgColor =
        dur !== null
          ? getTransitColor(dur)
          : status === 'likely_closed_no_snow'
            ? '#B45309'
            : '#475569';
      const textColor =
        dur !== null ? getTransitTextColor(dur) : '#FFFFFF';
      const label =
        dur !== null
          ? formatDuration(dur)
          : tr?.status === 'loading'
            ? '···'
            : `${hub.canton}`;

      const hasLift =
        hub.accessType === 'lift_required' || hub.accessType === 'optional_lift';
      const snowClosed = status === 'likely_closed_no_snow';
      const dimmed =
        (dur !== null && dur > maxTravelMin) || (!visible && selected);

      const html = `<button type="button" class="nordic-hub-marker${selected ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}" style="background:${bgColor};color:${textColor};border-color:${textColor === '#0F172A' ? '#0F172A' : '#FFFFFF'};" aria-label="${hub.name} ${label}">${
        hasLift ? CABLEWAY_SVG : ''
      }<span>${label}</span></button>`;

      const icon = L.divIcon({
        html,
        className: 'nordic-hub-icon',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const m = L.marker([hub.lat, hub.lng], {
        icon,
        zIndexOffset: selected ? 800 : 100,
      });
      const tipLines = [
        `<strong>${hub.name}</strong>`,
        `${hub.canton} · ${hub.minAltM}–${hub.maxAltM} m`,
        dur !== null ? `${t.sortTravelTime}: ${formatDuration(dur)}` : '',
        snow ? `${snow.snowDepthCm} cm (${t.snowModelShort})` : '',
        snowClosed ? t.statuses.likely_closed_no_snow : '',
        hub.accessType === 'lift_required' ? t.accessTypes.lift_required : '',
      ].filter(Boolean);

      m.bindTooltip(tipLines.join('<br/>'), {
        direction: 'top',
        offset: [0, -14],
        className: 'nordic-trail-tooltip',
      });
      m.on('click', () => onSelectHub(hub.id));
      m.addTo(group);
    });
  }, [
    hubs,
    visibleHubIds,
    selectedHubId,
    transitMap,
    snowMap,
    trails,
    maxTravelMin,
    t,
    onSelectHub,
  ]);

  // Fit bounds safely when selecting a hub (waits for non-zero container size and avoids NaN flyTo)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHubId) return;
    const hub = hubs.find((h) => h.id === selectedHubId);
    if (!hub) return;
    const [south, west, north, east] = hub.bbox;
    if (
      !isValidLatLng(south, west) ||
      !isValidLatLng(north, east) ||
      south >= north ||
      west >= east
    ) {
      return;
    }

    let rafId = 0;
    let attempts = 0;

    const tryFit = () => {
      const m = mapRef.current;
      const el = containerRef.current;
      if (!m || !el) return;
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        m.invalidateSize({animate: false});
        const size = m.getSize();
        if (size.x > 20 && size.y > 20) {
          const padX = Math.min(40, Math.floor(size.x * 0.15));
          const padY = Math.min(40, Math.floor(size.y * 0.15));
          m.stop();
          m.fitBounds(
            [
              [south, west],
              [north, east],
            ],
            {
              padding: [padY, padX],
              maxZoom: 13,
              animate: size.x >= 160 && size.y >= 160,
            }
          );
          return;
        }
      }
      attempts += 1;
      if (attempts < 10) {
        rafId = window.requestAnimationFrame(tryFit);
      } else if (
        el.clientWidth > 0 &&
        el.clientHeight > 0 &&
        isValidLatLng(hub.lat, hub.lng)
      ) {
        m.stop();
        m.setView([hub.lat, hub.lng], 12, {animate: false});
      }
    };

    rafId = window.requestAnimationFrame(tryFit);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [selectedHubId, hubs]);

  // Render live OpenStreetMap nordic trails
  useEffect(() => {
    const group = trailsLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (!selectedHubId || trails.length === 0) return;
    const snow = snowMap[selectedHubId];

    const sortedTrails = [...trails].sort((a, b) => {
      const aSel = a.id === selectedTrailId ? 1 : 0;
      const bSel = b.id === selectedTrailId ? 1 : 0;
      if (aSel !== bSel) return aSel - bSel;
      return b.lengthKm - a.lengthKm;
    });

    sortedTrails.forEach((trail) => {
      const primary = trail.coords.filter(([lat, lng]) => isValidLatLng(lat, lng));
      if (primary.length < 2) return;
      const extras = (trail.extraCoords ?? [])
        .map((c) => c.filter(([lat, lng]) => isValidLatLng(lat, lng)))
        .filter((c) => c.length >= 2);
      const isSelected = trail.id === selectedTrailId;
      const status = computeTrailStatus(trail, snow);
      const baseColor = DIFF_COLORS[trail.difficulty];
      const strokeColor =
        status === 'closed'
          ? '#94A3B8'
          : status === 'likely_closed_no_snow'
            ? '#B45309'
            : baseColor;
      const dashArray =
        status === 'open'
          ? undefined
          : status === 'closed'
            ? '2 7'
            : status === 'likely_closed_no_snow'
              ? '7 5'
              : '10 6';

      const latLngs = extras.length > 0 ? [primary, ...extras] : primary;

      const line = L.polyline(latLngs, {
        color: strokeColor,
        weight: isSelected ? 6 : trail.difficulty === 'unknown' ? 2.5 : 3.5,
        opacity: isSelected ? 1 : status === 'closed' ? 0.55 : 0.9,
        dashArray: isSelected ? undefined : dashArray,
        lineCap: 'round',
        lineJoin: 'round',
      });

      const title = trail.isUnnamed ? t.unnamedTrack : trail.name;
      line.bindTooltip(
        `<strong>${title}</strong><br/>${t.difficulties[trail.difficulty]} · ${trail.lengthKm.toFixed(1)} km · ${t.statuses[status]}`,
        {sticky: true, className: 'nordic-trail-tooltip'}
      );
      line.on('click', () => onSelectTrail(trail.id));
      line.addTo(group);
      if (isSelected) line.bringToFront();
    });
  }, [selectedHubId, trails, selectedTrailId, snowMap, t, onSelectTrail]);

  // Sync elevation profile hover position dot
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (hoverDotRef.current) {
      map.removeLayer(hoverDotRef.current);
      hoverDotRef.current = null;
    }
    if (!hoveredPoint || !isValidLatLng(hoveredPoint.lat, hoveredPoint.lng)) return;
    hoverDotRef.current = L.circleMarker([hoveredPoint.lat, hoveredPoint.lng], {
      radius: 6,
      fillColor: '#1E40AF',
      fillOpacity: 1,
      color: '#FFFFFF',
      weight: 2.5,
      interactive: false,
    }).addTo(map);
  }, [hoveredPoint]);

  return (
    <div className="flex flex-col w-full h-full overflow-hidden">
      {/* Unobstructed Active Map Canvas */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <div ref={containerRef} className="w-full h-full z-0" />
        <canvas
          ref={zoneCanvasRef}
          className="pointer-events-none absolute inset-0 z-[350]"
        />
      </div>

      {/* Docked Legend Bar BELOW the map (never overlaps pins or trails) */}
      <div className="shrink-0 bg-white border-t border-[#E2E8F0] px-3 py-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-[11px] text-[#334155]">
        {/* Left: Zones / Pins toggle + Colorblind-safe transit ramp */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md shrink-0">
            <button
              type="button"
              onClick={() => onToggleZones(true)}
              className={`px-2 py-0.5 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                showZones
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.zonesLabel}
            </button>
            <button
              type="button"
              onClick={() => onToggleZones(false)}
              className={`px-2 py-0.5 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                !showZones
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.pinsLabel}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono-tabular">
            <span className="font-sans font-medium text-[#0F172A] whitespace-nowrap">
              {t.transitZoneLegend}:
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs shrink-0" style={{background: '#1E40AF'}} />
              ≤45 min
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs shrink-0" style={{background: '#0284C7'}} />
              46–90
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span
                className="w-3 h-3 rounded-xs border border-[#0F172A]/25 shrink-0"
                style={{background: '#EAB308'}}
              />
              91–135
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs shrink-0" style={{background: '#7E22CE'}} />
              136–180
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="w-3 h-3 rounded-xs shrink-0" style={{background: '#64748B'}} />
              180+
            </span>
          </div>
        </div>

        {/* Right: Trail key (when area open) + Slope > 30° toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {selectedHubId && (
            <div className="flex items-center gap-2.5 text-[#334155]">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-3 h-1 rounded-full bg-[#1D4ED8]" />
                {t.difficulties.easy}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-3 h-1 rounded-full bg-[#D55E00]" />
                {t.difficulties.medium}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-3 h-1 rounded-full bg-[#111827]" />
                {t.difficulties.hard}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[#475569]">
                <span className="w-3.5 border-t-2 border-dashed border-[#64748B]" />
                {t.statuses.no_report}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[#B45309]">
                <span className="w-3.5 border-t-2 border-dashed border-[#B45309]" />
                {t.noSnowShort}
              </span>
            </div>
          )}

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#475569] hover:text-[#0F172A] whitespace-nowrap">
            <input
              type="checkbox"
              checked={showSlope}
              onChange={onToggleSlope}
              className="rounded border-[#CBD5E1] accent-[#1E40AF]"
            />
            <span>{t.slopeLayer}</span>
          </label>
        </div>
      </div>
    </div>
  );
}

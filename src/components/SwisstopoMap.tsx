import {useEffect, useRef} from 'react';
import L from 'leaflet';
import type {
  DerivedStatus,
  ElevationPoint,
  MapBaseLayer,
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
  baseLayer: MapBaseLayer;
  showZones: boolean;
  showWildlife: boolean;
  showSlope: boolean;
  maxTravelMin: number;
  onSelectHub: (hubId: string) => void;
  onSelectTrail: (trailId: string) => void;
  onChangeBaseLayer: (layer: MapBaseLayer) => void;
  onToggleZones: (show: boolean) => void;
  onToggleWildlife: () => void;
  onToggleSlope: () => void;
  resetSignal: number;
}

const SWISSTOPO_GREY =
  'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg';
const SWISSTOPO_COLOR =
  'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg';
const SWISSTOPO_WILDLIFE =
  'https://wmts.geo.admin.ch/1.0.0/ch.bafu.wrz-wildruhezonen_portal/default/current/3857/{z}/{x}/{y}.png';
const SWISSTOPO_SLOPE =
  'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.hangneigung-ueber_30/default/current/3857/{z}/{x}/{y}.png';

const DIFF_COLORS: Record<TrailSegment['difficulty'], string> = {
  easy: '#2563EB',
  medium: '#DC2626',
  hard: '#111827',
  unknown: '#64748B',
};

const CABLEWAY_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M2 8l20-4"/><path d="M12 6v5"/><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M6 15h12"/></svg>`;

/**
 * Custom HTML5 Canvas overlay drawing Chronotrains-style organic isochrone contours
 * clipped strictly to the Swiss border polygon using real resolved ÖPNV station durations.
 */
function drawTransitZonesCanvas(
  canvas: HTMLCanvasElement,
  map: L.Map,
  samples: ZoneSample[],
  maxTravelMin: number
) {
  const size = map.getSize();
  const zoom = map.getZoom();
  canvas.width = size.x;
  canvas.height = size.y;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size.x, size.y);

  // Fade zones out cleanly when zoomed into a local valley so trails stay crisp
  if (samples.length < 3 || zoom >= 12) return;
  const zoomFade = zoom <= 9 ? 1 : Math.max(0.18, 1 - (zoom - 9) * 0.28);

  // Clip drawing region to Switzerland national border
  ctx.save();
  ctx.beginPath();
  SWITZERLAND_BORDER.forEach(([lat, lng], i) => {
    const pt = map.latLngToContainerPoint([lat, lng]);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.clip();

  // Compute grid on downsampled buffer for silky 60fps rendering
  const step = 4;
  const gw = Math.ceil(size.x / step);
  const gh = Math.ceil(size.y / step);

  const samplePts = samples.map((s) => {
    const pt = map.latLngToContainerPoint([s.lat, s.lng]);
    return {x: pt.x, y: pt.y, min: s.minutes};
  });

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
  const power = 2.6; // sharper rail-corridor contour separation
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
      // Softly attenuate regions above the user's max travel time slider
      const overCap = est > maxTravelMin + 15;
      const [r, g, bl, a] = getTransitZoneRgba(est);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = bl;
      data[idx + 3] = Math.round(a * zoomFade * (overCap ? 0.35 : 1));
    }
  }

  // Draw crisp subtle contour edges where band index changes
  for (let gy = 1; gy < gh - 1; gy++) {
    for (let gx = 1; gx < gw - 1; gx++) {
      const cur = gridBand[gy * gw + gx];
      if (
        cur !== gridBand[gy * gw + gx + 1] ||
        cur !== gridBand[(gy + 1) * gw + gx]
      ) {
        const idx = (gy * gw + gx) * 4;
        data[idx] = Math.max(0, data[idx] - 32);
        data[idx + 1] = Math.max(0, data[idx + 1] - 32);
        data[idx + 2] = Math.max(0, data[idx + 2] - 32);
        data[idx + 3] = Math.min(185, Math.round(data[idx + 3] + 50 * zoomFade));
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
  baseLayer,
  showZones,
  showWildlife,
  showSlope,
  maxTravelMin,
  onSelectHub,
  onSelectTrail,
  onChangeBaseLayer,
  onToggleZones,
  onToggleWildlife,
  onToggleSlope,
  resetSignal,
}: SwisstopoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<L.TileLayer | null>(null);
  const wildlifeTileRef = useRef<L.TileLayer | null>(null);
  const slopeTileRef = useRef<L.TileLayer | null>(null);
  const zoneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const trailsLayerRef = useRef<L.LayerGroup | null>(null);
  const originMarkerRef = useRef<L.CircleMarker | null>(null);
  const hoverDotRef = useRef<L.CircleMarker | null>(null);

  // Store latest zone props in ref so map move events always draw fresh data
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
  };

  // Initialize Leaflet map once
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

    const tile = L.tileLayer(SWISSTOPO_GREY, {
      attribution:
        '&copy; <a href="https://www.swisstopo.ch" target="_blank" rel="noopener noreferrer">swisstopo</a> · &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a> · transport.opendata.ch · Open-Meteo',
      maxZoom: 18,
    }).addTo(map);

    baseTileRef.current = tile;
    trailsLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on('moveend zoomend resize', () => {
      redrawZones();
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Reset view when requested (e.g., clicking logo or Map nav)
  useEffect(() => {
    if (resetSignal > 0 && mapRef.current) {
      mapRef.current.flyTo([46.8182, 8.2275], 8, {duration: 0.55});
    }
  }, [resetSignal]);

  // Swap Swisstopo grey/color base layer
  useEffect(() => {
    if (!baseTileRef.current) return;
    baseTileRef.current.setUrl(baseLayer === 'grey' ? SWISSTOPO_GREY : SWISSTOPO_COLOR);
  }, [baseLayer]);

  // Toggle optional Swisstopo overlays
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (showWildlife) {
      if (!wildlifeTileRef.current) {
        wildlifeTileRef.current = L.tileLayer(SWISSTOPO_WILDLIFE, {
          opacity: 0.55,
          maxZoom: 18,
        }).addTo(map);
      }
    } else if (wildlifeTileRef.current) {
      map.removeLayer(wildlifeTileRef.current);
      wildlifeTileRef.current = null;
    }
  }, [showWildlife]);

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

  // Redraw Chronotrains-style transit zones when data or toggle changes
  useEffect(() => {
    redrawZones();
  }, [showZones, anchorTimes, transitMap, origin, maxTravelMin]);

  // Render origin marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (originMarkerRef.current) {
      map.removeLayer(originMarkerRef.current);
    }
    const marker = L.circleMarker([origin.lat, origin.lng], {
      radius: 7,
      fillColor: '#0B5CAD',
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

  // Render ski area hub markers with unambiguous transit duration labels
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    hubs.forEach((hub) => {
      const visible = visibleHubIds.has(hub.id);
      const selected = hub.id === selectedHubId;
      if (!visible && !selected) return;

      const tr = transitMap[hub.id];
      const snow = snowMap[hub.id];
      const status: DerivedStatus = inferAreaStatus(snow, selected ? trails : undefined);
      const dur = tr?.bestDurationMin ?? null;
      const bgColor =
        dur !== null ? getTransitColor(dur) : status === 'likely_closed_no_snow' ? '#92400E' : '#475569';
      const label =
        dur !== null
          ? formatDuration(dur)
          : tr?.status === 'loading'
            ? '···'
            : `${hub.canton}`;

      const hasLift = hub.accessType === 'lift_required' || hub.accessType === 'optional_lift';
      const snowClosed = status === 'likely_closed_no_snow';
      const dimmed =
        (dur !== null && dur > maxTravelMin) || (!visible && selected);

      const html = `<button type="button" class="nordic-hub-marker${selected ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}" style="background:${bgColor};color:#ffffff;" aria-label="${hub.name} ${label}">${
        hasLift ? CABLEWAY_SVG : ''
      }<span>${label}</span></button>`;

      const icon = L.divIcon({
        html,
        className: 'nordic-hub-icon',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const m = L.marker([hub.lat, hub.lng], {icon, zIndexOffset: selected ? 800 : 100});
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

  // Fit map bounds smoothly when a hub is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHubId) return;
    const hub = hubs.find((h) => h.id === selectedHubId);
    if (!hub) return;
    const [south, west, north, east] = hub.bbox;
    map.flyToBounds(
      [
        [south, west],
        [north, east],
      ],
      {paddingTopLeft: [40, 40], paddingBottomRight: [400, 40], maxZoom: 13, duration: 0.65}
    );
  }, [selectedHubId, hubs]);

  // Render live OpenStreetMap nordic trails with downhill-style colors & status dashes
  useEffect(() => {
    const group = trailsLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (!selectedHubId || trails.length === 0) return;
    const snow = snowMap[selectedHubId];

    trails.forEach((trail) => {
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

      const line = L.polyline(trail.coords, {
        color: strokeColor,
        weight: isSelected ? 6 : trail.difficulty === 'unknown' ? 2.5 : 3.5,
        opacity: isSelected ? 1 : status === 'closed' ? 0.55 : 0.88,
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
    });
  }, [selectedHubId, trails, selectedTrailId, snowMap, t, onSelectTrail]);

  // Sync elevation profile hover position dot on map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (hoverDotRef.current) {
      map.removeLayer(hoverDotRef.current);
      hoverDotRef.current = null;
    }
    if (!hoveredPoint) return;
    hoverDotRef.current = L.circleMarker([hoveredPoint.lat, hoveredPoint.lng], {
      radius: 6,
      fillColor: '#0B5CAD',
      fillOpacity: 1,
      color: '#FFFFFF',
      weight: 2.5,
      interactive: false,
    }).addTo(map);
  }, [hoveredPoint]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Non-interactive overlay canvas for Chronotrains-style transit reachability zones */}
      <canvas
        ref={zoneCanvasRef}
        className="pointer-events-none absolute inset-0 z-[350]"
      />

      {/* Compact bottom-left floating map legend & layer controls */}
      <div className="absolute bottom-4 left-4 z-[450] bg-white/95 backdrop-blur-sm border border-[#CBD5E1] rounded-lg shadow-sm p-3 flex flex-col gap-2.5 max-w-[270px] text-xs">
        {/* Zones / Pins toggle + Swisstopo Grey / Color toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
            <button
              type="button"
              onClick={() => onToggleZones(true)}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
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
              className={`px-2 py-1 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                !showZones
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.pinsLabel}
            </button>
          </div>
          <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
            <button
              type="button"
              onClick={() => onChangeBaseLayer('grey')}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                baseLayer === 'grey'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.greyMap}
            </button>
            <button
              type="button"
              onClick={() => onChangeBaseLayer('color')}
              className={`px-2 py-1 rounded font-medium whitespace-nowrap cursor-pointer transition-colors ${
                baseLayer === 'color'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.colorMap}
            </button>
          </div>
        </div>

        {/* Transit time color ramp */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#475569]">
            <span className="font-medium text-[#0F172A]">{t.transitZoneLegend}</span>
          </div>
          <div className="grid grid-cols-4 h-2 rounded-sm overflow-hidden">
            <span style={{background: '#0F766E'}} />
            <span style={{background: '#15803D'}} />
            <span style={{background: '#B45309'}} />
            <span style={{background: '#C2410C'}} />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[#475569]">
            <span>≤45 min</span>
            <span>90</span>
            <span>135</span>
            <span>180+</span>
          </div>
        </div>

        {/* Trail difficulty & line status legend when zoomed into an area */}
        {selectedHubId && (
          <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2 text-[#334155]">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-1 rounded-full bg-[#2563EB]" />
                {t.difficulties.easy}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-1 rounded-full bg-[#DC2626]" />
                {t.difficulties.medium}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-1 rounded-full bg-[#111827]" />
                {t.difficulties.hard}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] text-[#475569]">
              <span className="inline-flex items-center gap-1">
                <span className="w-3.5 border-t-2 border-dashed border-[#64748B]" />
                {t.statuses.no_report}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3.5 border-t-2 border-dashed border-[#B45309]" />
                No snow
              </span>
            </div>
          </div>
        )}

        {/* Optional Swisstopo winter context overlays */}
        <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#475569]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#0F172A]">
            <input
              type="checkbox"
              checked={showWildlife}
              onChange={onToggleWildlife}
              className="rounded border-[#CBD5E1] accent-[#0B5CAD]"
            />
            <span className="whitespace-nowrap">{t.wildlifeLayer}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#0F172A]">
            <input
              type="checkbox"
              checked={showSlope}
              onChange={onToggleSlope}
              className="rounded border-[#CBD5E1] accent-[#0B5CAD]"
            />
            <span className="whitespace-nowrap">{t.slopeLayer}</span>
          </label>
        </div>
      </div>
    </div>
  );
}

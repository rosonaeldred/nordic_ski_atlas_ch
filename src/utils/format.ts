import type {DerivedStatus, SnowEstimate, TrailSegment} from '../types';
import type {Translations} from '../i18n/translations';

export const NO_SNOW_THRESHOLD_CM = 5;

/**
 * Format public transit duration unambiguously.
 * Never outputs bare "m" so minutes are never confused with meters of altitude or distance.
 */
export function formatDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) {
    return '—';
  }
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) {
    return `${total} min`;
  }
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h}h ${String(m).padStart(2, '0')}`;
}

export function formatTransfers(
  transfers: number | null | undefined,
  t: Translations
): string {
  if (transfers === null || transfers === undefined || Number.isNaN(transfers)) {
    return '';
  }
  if (transfers === 0) return t.directTransfer;
  if (transfers === 1) return t.oneTransfer;
  return t.manyTransfers(transfers);
}

export function formatTimeHHMM(iso: string | undefined): string {
  if (!iso) return '—';
  const match = iso.match(/T(\d{2}:\d{2})/);
  if (match) return match[1];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatAltitudeBand(minM: number, maxM: number): string {
  const fmt = (n: number) => n.toLocaleString('en-US').replace(/,/g, "'");
  if (Math.abs(maxM - minM) < 40) return `${fmt(minM)} m`;
  return `${fmt(minM)}–${fmt(maxM)} m`;
}

export function formatMeters(n: number): string {
  return `${Math.round(n).toLocaleString('en-US').replace(/,/g, "'")} m`;
}

/**
 * Colorblind-safe (deuteranopia, protanopia, tritanopia) transit duration palette
 * inspired by Okabe-Ito & Viridis — zero red-green collision, high luminance steps
 * so fast vs. slow zones read clearly over pale grey Swisstopo maps.
 */
export function getTransitColor(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return '#475569';
  if (minutes <= 45) return '#1E40AF'; // Deep blue
  if (minutes <= 90) return '#0284C7'; // Sky blue / cyan
  if (minutes <= 135) return '#EAB308'; // Warm gold
  if (minutes <= 180) return '#7E22CE'; // Rich purple
  return '#64748B'; // Neutral slate
}

export function getTransitTextColor(minutes: number | null | undefined): string {
  if (minutes !== null && minutes !== undefined && minutes > 90 && minutes <= 135) {
    return '#0F172A'; // High-contrast dark ink on warm gold
  }
  return '#FFFFFF';
}

export function getTransitZoneRgba(minutes: number): [number, number, number, number] {
  if (minutes <= 45) return [30, 64, 175, 92]; // Deep blue
  if (minutes <= 90) return [14, 165, 233, 76]; // Sky blue
  if (minutes <= 135) return [234, 179, 8, 86]; // Warm gold
  if (minutes <= 180) return [126, 34, 206, 62]; // Rich purple
  return [100, 116, 139, 28]; // Faint outer slate
}

export function inferAreaStatus(
  snow: SnowEstimate | undefined,
  trails: TrailSegment[] | undefined,
  thresholdCm = NO_SNOW_THRESHOLD_CM
): DerivedStatus {
  if (trails && trails.length > 0) {
    const hasOpen = trails.some((tr) => tr.osmStatus === 'open');
    const allClosed = trails.every((tr) => tr.osmStatus === 'closed');
    if (hasOpen) return 'open';
    if (allClosed) return 'closed';
  }
  if (snow && snow.snowDepthCm < thresholdCm) {
    return 'likely_closed_no_snow';
  }
  return 'no_report';
}

export function computeTrailStatus(
  trail: TrailSegment,
  snow: SnowEstimate | undefined,
  thresholdCm = NO_SNOW_THRESHOLD_CM
): DerivedStatus {
  if (trail.osmStatus === 'open') return 'open';
  if (trail.osmStatus === 'closed') return 'closed';
  if (snow && snow.snowDepthCm < thresholdCm) return 'likely_closed_no_snow';
  return 'no_report';
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function polylineLengthKm(coords: [number, number][]): number {
  let sum = 0;
  for (let i = 1; i < coords.length; i++) {
    sum += haversineKm(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1]);
  }
  return sum;
}

/**
 * Official Swisstopo approximate conversion from WGS84 (lat/lng) to Swiss LV95 (EPSG:2056).
 * Accurate to < 1 meter inside Switzerland — ideal for api3.geo.admin.ch/rest/services/profile.json.
 */
export function wgs84ToLv95(lat: number, lng: number): [number, number] {
  const latSec = lat * 3600;
  const lngSec = lng * 3600;
  const latAux = (latSec - 169028.66) / 10000;
  const lngAux = (lngSec - 26782.5) / 10000;

  const easting =
    2600072.37 +
    211455.93 * lngAux -
    10938.51 * lngAux * latAux -
    0.36 * lngAux * latAux * latAux -
    44.54 * lngAux * lngAux * lngAux;

  const northing =
    1200147.07 +
    308807.95 * latAux +
    3745.25 * lngAux * lngAux +
    76.63 * latAux * latAux -
    194.56 * lngAux * lngAux * latAux +
    119.79 * latAux * latAux * latAux;

  return [Math.round(easting), Math.round(northing)];
}

export function defaultDepartureInputs(): {date: string; time: string} {
  const now = new Date();
  // Round up to next 15 min
  const next = new Date(now.getTime() + 15 * 60 * 1000);
  const yyyy = next.getFullYear();
  const mm = String(next.getMonth() + 1).padStart(2, '0');
  const dd = String(next.getDate()).padStart(2, '0');
  const hh = String(next.getHours()).padStart(2, '0');
  const min = String(Math.floor(next.getMinutes() / 15) * 15).padStart(2, '0');
  return {date: `${yyyy}-${mm}-${dd}`, time: `${hh}:${min}`};
}

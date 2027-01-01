import type {TransitConnection, TransitLeg, TransitLocation} from '../types';
import {dedupeInflight, getCached, setCached} from './cache';

const BASE = 'https://transport.opendata.ch/v1';
const TRANSIT_TTL_MS = 60 * 60 * 1000; // 60 minutes
const LOC_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const CABLEWAY_CATEGORIES = new Set([
  'FUN',
  'GB',
  'LB',
  'PB',
  'SL',
  'SLB',
  'LS',
  'KB',
  'CAB',
  'AT',
  'TG',
  'SCH',
  'BAT',
]);

function parseDurationMinutes(raw: string | null | undefined): number {
  if (!raw) return 0;
  // Format from transport.opendata.ch: "00d01:45:00"
  const m = raw.match(/(\d+)d(\d{2}):(\d{2}):(\d{2})/);
  if (!m) return 0;
  const days = Number(m[1]);
  const hours = Number(m[2]);
  const mins = Number(m[3]);
  return days * 24 * 60 + hours * 60 + mins;
}

export async function searchSwissStations(
  query: string,
  signal?: AbortSignal
): Promise<TransitLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const cacheKey = `loc_${trimmed.toLowerCase()}`;
  const cached = getCached<TransitLocation[]>(cacheKey);
  if (cached) return cached;

  // Intentionally NO custom headers to avoid CORS preflight on transport.opendata.ch
  const url = `${BASE}/locations?query=${encodeURIComponent(trimmed)}&type=station`;
  const res = await fetch(url, {signal});
  if (!res.ok) {
    throw new Error(`Transit locations error (${res.status})`);
  }
  const data = (await res.json()) as {stations?: TransitLocation[]};
  const stations = (data.stations ?? [])
    .filter((s) => Boolean(s.name))
    .slice(0, 8);
  setCached(cacheKey, stations, LOC_TTL_MS);
  return stations;
}

interface RawSection {
  departure?: {
    departure?: string;
    station?: {name?: string};
  };
  arrival?: {
    arrival?: string;
    station?: {name?: string};
  };
  journey?: {
    category?: string;
    number?: string;
    operator?: string;
  } | null;
  walk?: {duration?: number} | null;
}

interface RawConnection {
  duration?: string;
  transfers?: number;
  products?: string[];
  from?: {departure?: string};
  to?: {arrival?: string};
  sections?: RawSection[];
}

export async function fetchTransitConnections(
  from: string,
  to: string,
  date?: string,
  time?: string,
  signal?: AbortSignal
): Promise<TransitConnection[]> {
  // Bucket time cleanly to 30-minute slots so nearby queries reuse cached schedules
  const mm = Number((time ?? '').slice(3, 5) || '0');
  const half = mm >= 30 ? '30' : '00';
  const hh = (time ?? '').slice(0, 2);
  const timeBucket = hh ? `${hh}:${half}` : '';
  const bucketKey = `${from.toLowerCase()}__${to.toLowerCase()}__${date ?? ''}__${timeBucket}`;
  const cacheKey = `conn_v2_${bucketKey}`;
  const cached = getCached<TransitConnection[]>(cacheKey);
  if (cached) return cached;

  return dedupeInflight(cacheKey, async () => {
    const params = new URLSearchParams({
      from,
      to,
      limit: '3',
    });
    if (date) params.set('date', date);
    if (time) params.set('time', time);

    const res = await fetch(`${BASE}/connections?${params.toString()}`, {signal});
  if (res.status === 429) {
    throw new Error('rate_limited');
  }
  if (!res.ok) {
    throw new Error(`http_${res.status}`);
  }
  const data = (await res.json()) as {connections?: RawConnection[]};
  const parsed: TransitConnection[] = (data.connections ?? [])
    .filter((c) => Boolean(c.duration))
    .map((c) => {
      const legs: TransitLeg[] = (c.sections ?? []).map((sec) => {
        const category = sec.journey?.category ?? '';
        const number = sec.journey?.number ?? '';
        const isWalk = Boolean(sec.walk && !sec.journey);
        const catUpper = category.toUpperCase();
        const isCableway =
          CABLEWAY_CATEGORIES.has(catUpper) ||
          /seil|gond|funic|cable|bahn/i.test(sec.journey?.operator ?? '');
        return {
          departureName: sec.departure?.station?.name ?? '',
          arrivalName: sec.arrival?.station?.name ?? '',
          departureTime: sec.departure?.departure ?? '',
          arrivalTime: sec.arrival?.arrival ?? '',
          category,
          number,
          operator: sec.journey?.operator,
          isWalk,
          isCableway,
        };
      });
      return {
        durationMinutes: parseDurationMinutes(c.duration),
        transfers: typeof c.transfers === 'number' ? c.transfers : Math.max(0, legs.filter((l) => !l.isWalk).length - 1),
        departureIso: c.from?.departure ?? '',
        arrivalIso: c.to?.arrival ?? '',
        products: c.products ?? [],
        includesCableway: legs.some((l) => l.isCableway),
        legs,
      };
    });

    if (parsed.length > 0) {
      setCached(cacheKey, parsed, TRANSIT_TTL_MS);
    }
    return parsed;
  });
}

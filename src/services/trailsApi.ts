import type {
  SkiAreaHub,
  TrailDifficulty,
  TrailSegment,
  TrailStyle,
} from '../types';
import {polylineLengthKm} from '../utils/format';
import {getCached, setCached} from './cache';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const TRAILS_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface OverpassElement {
  type: 'way' | 'relation';
  id: number;
  tags?: Record<string, string>;
  geometry?: {lat: number; lon: number}[];
}

function parseDifficulty(tag: string | undefined): TrailDifficulty {
  if (!tag) return 'unknown';
  const v = tag.toLowerCase();
  if (v === 'novice' || v === 'easy') return 'easy';
  if (v === 'intermediate') return 'medium';
  if (v === 'advanced' || v === 'expert' || v === 'freeride') return 'hard';
  return 'unknown';
}

function parseStyle(tag: string | undefined): TrailStyle {
  if (!tag) return 'unknown';
  const v = tag.toLowerCase();
  const hasClassic = v.includes('classic');
  const hasSkating = v.includes('skating') || v.includes('skate');
  if (hasClassic && hasSkating) return 'both';
  if (hasClassic) return 'classic';
  if (hasSkating) return 'skating';
  return 'unknown';
}

function parseOsmStatus(tags: Record<string, string> | undefined): 'open' | 'closed' | 'unknown' {
  if (!tags) return 'unknown';
  if (tags.opening_status === 'open' || tags['piste:status'] === 'open') return 'open';
  if (
    tags.opening_status === 'closed' ||
    tags['piste:status'] === 'closed' ||
    tags.access === 'no'
  ) {
    return 'closed';
  }
  return 'unknown';
}

/**
 * Fetches live OpenStreetMap cross-country ski trails (`piste:type=nordic`)
 * within the hub's bounding box, with mirror fallback and 24h caching.
 */
export async function fetchHubTrails(
  hub: SkiAreaHub,
  signal?: AbortSignal
): Promise<TrailSegment[]> {
  const cacheKey = `osm_trails_v1_${hub.id}`;
  const cached = getCached<TrailSegment[]>(cacheKey);
  if (cached) return cached;

  const [south, west, north, east] = hub.bbox;
  const query = `[out:json][timeout:18];way["piste:type"="nordic"](${south},${west},${north},${east});out tags geom;`;

  let lastErr: Error | null = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const url = `${endpoint}?data=${encodeURIComponent(query)}`;
      const res = await fetch(url, {signal});
      if (!res.ok) {
        lastErr = new Error(`Overpass HTTP ${res.status}`);
        continue;
      }
      const data = (await res.json()) as {elements?: OverpassElement[]};
      const ways = (data.elements ?? []).filter(
        (el) => el.type === 'way' && Array.isArray(el.geometry) && el.geometry.length >= 2
      );

      // Deduplicate/group unnamed micro-segments lightly while preserving real OSM trail lines
      const trails: TrailSegment[] = ways.map((el) => {
        const coords: [number, number][] = (el.geometry ?? []).map((p) => [p.lat, p.lon]);
        const tags = el.tags ?? {};
        const name = tags.name || tags['piste:name'] || tags.ref || '';
        const explicitLen = tags.distance ? parseFloat(tags.distance) : NaN;
        const lengthKm =
          !Number.isNaN(explicitLen) && explicitLen > 0 && explicitLen < 120
            ? explicitLen
            : Math.round(polylineLengthKm(coords) * 100) / 100;

        return {
          id: `way-${el.id}`,
          name: name.trim(),
          isUnnamed: name.trim().length === 0,
          difficulty: parseDifficulty(tags['piste:difficulty']),
          style: parseStyle(tags['piste:grooming']),
          lit: tags.lit === 'yes' || tags['piste:lit'] === 'yes',
          lengthKm,
          coords,
          osmStatus: parseOsmStatus(tags),
        };
      });

      // Sort named trails first, then longer tracks first
      trails.sort((a, b) => {
        if (a.isUnnamed !== b.isUnnamed) return a.isUnnamed ? 1 : -1;
        return b.lengthKm - a.lengthKm;
      });

      // Keep top 120 segments for snappy rendering
      const capped = trails.slice(0, 120);
      setCached(cacheKey, capped, TRAILS_TTL_MS);
      return capped;
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      lastErr = err as Error;
    }
  }

  throw lastErr ?? new Error('Unable to load trails from Overpass API');
}

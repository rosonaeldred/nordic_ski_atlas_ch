import type {
  SkiAreaHub,
  TrailDifficulty,
  TrailSegment,
  TrailStyle,
} from '../types';
import {polylineLengthKm} from '../utils/format';
import {dedupeInflight, getCached, setCached} from './cache';
import {fetchOfficialClubTrails} from './clubFeeds';

const OVERPASS_ENDPOINTS = [
  'https://overpass.osm.ch/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

const TRAILS_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MIN_TRAIL_KM = 1.5;

function toValidCoords(
  geom: ({lat: number; lon: number} | null | undefined)[] | undefined
): [number, number][] {
  if (!Array.isArray(geom)) return [];
  const out: [number, number][] = [];
  for (const p of geom) {
    if (p && Number.isFinite(p.lat) && Number.isFinite(p.lon)) {
      out.push([p.lat, p.lon]);
    }
  }
  return out;
}

interface OverpassRelationMember {
  type: 'node' | 'way' | 'relation';
  ref: number;
  role?: string;
  geometry?: {lat: number; lon: number}[];
}

interface OverpassElement {
  type: 'way' | 'relation';
  id: number;
  tags?: Record<string, string>;
  geometry?: {lat: number; lon: number}[];
  members?: OverpassRelationMember[];
}

function parseDifficulty(tag: string | undefined): TrailDifficulty {
  if (!tag) return 'unknown';
  const v = tag.toLowerCase();
  if (v === 'novice' || v === 'easy') return 'easy';
  if (v === 'intermediate') return 'medium';
  if (v === 'advanced' || v === 'expert' || v === 'freeride') return 'hard';
  return 'unknown';
}

function parseColourDifficulty(tags: Record<string, string>): TrailDifficulty {
  const raw = (tags.colour || tags.symbol || '').toLowerCase();
  if (raw === 'blue' || raw === 'blau' || raw === 'bleu') return 'easy';
  if (raw === 'red' || raw === 'rot' || raw === 'rouge') return 'medium';
  if (raw === 'black' || raw === 'schwarz' || raw === 'noir') return 'hard';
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

function mergeStyle(a: TrailStyle, b: TrailStyle): TrailStyle {
  if (a === 'unknown') return b;
  if (b === 'unknown') return a;
  if (a === b) return a;
  return 'both';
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

function coordsMatch(a: [number, number], b: [number, number]): boolean {
  return Math.abs(a[0] - b[0]) < 1.5e-5 && Math.abs(a[1] - b[1]) < 1.5e-5;
}

function mergeCoordChains(coordsList: [number, number][][]): [number, number][][] {
  const used = new Set<number>();
  const chains: [number, number][][] = [];

  for (let i = 0; i < coordsList.length; i++) {
    if (used.has(i)) continue;
    used.add(i);
    let chain = [...coordsList[i]];
    let grew = true;
    while (grew) {
      grew = false;
      const head = chain[0];
      const tail = chain[chain.length - 1];
      for (let j = 0; j < coordsList.length; j++) {
        if (used.has(j)) continue;
        const cand = coordsList[j];
        const cHead = cand[0];
        const cTail = cand[cand.length - 1];
        if (coordsMatch(tail, cHead)) {
          chain = chain.concat(cand.slice(1));
        } else if (coordsMatch(tail, cTail)) {
          chain = chain.concat([...cand].reverse().slice(1));
        } else if (coordsMatch(head, cTail)) {
          chain = cand.slice(0, -1).concat(chain);
        } else if (coordsMatch(head, cHead)) {
          chain = [...cand].reverse().slice(0, -1).concat(chain);
        } else {
          continue;
        }
        used.add(j);
        grew = true;
        break;
      }
    }
    chains.push(chain);
  }

  chains.sort((a, b) => polylineLengthKm(b) - polylineLengthKm(a));
  return chains;
}

function mergeContiguousSegments(segments: TrailSegment[]): TrailSegment[] {
  const used = new Set<number>();
  const merged: TrailSegment[] = [];

  for (let i = 0; i < segments.length; i++) {
    if (used.has(i)) continue;
    used.add(i);

    const base = segments[i];
    let chain = [...base.coords];
    let status = base.osmStatus;
    const key = `${base.name}|${base.difficulty}|${base.style}|${base.lit}`;

    let grew = true;
    while (grew) {
      grew = false;
      const head = chain[0];
      const tail = chain[chain.length - 1];

      for (let j = 0; j < segments.length; j++) {
        if (used.has(j)) continue;
        const cand = segments[j];
        if (`${cand.name}|${cand.difficulty}|${cand.style}|${cand.lit}` !== key) {
          continue;
        }
        const cHead = cand.coords[0];
        const cTail = cand.coords[cand.coords.length - 1];

        if (coordsMatch(tail, cHead)) {
          chain = chain.concat(cand.coords.slice(1));
        } else if (coordsMatch(tail, cTail)) {
          chain = chain.concat([...cand.coords].reverse().slice(1));
        } else if (coordsMatch(head, cTail)) {
          chain = cand.coords.slice(0, -1).concat(chain);
        } else if (coordsMatch(head, cHead)) {
          chain = [...cand.coords].reverse().slice(0, -1).concat(chain);
        } else {
          continue;
        }

        if (status === 'closed' || cand.osmStatus === 'closed') {
          status = 'closed';
        } else if (status === 'unknown' || cand.osmStatus === 'unknown') {
          status = 'unknown';
        } else {
          status = 'open';
        }
        used.add(j);
        grew = true;
        break;
      }
    }

    merged.push({
      ...base,
      coords: chain,
      lengthKm: Math.round(polylineLengthKm(chain) * 100) / 100,
      osmStatus: status,
    });
  }

  return merged;
}

function segmentIntersectsBbox(
  coords: [number, number][],
  bbox: [number, number, number, number]
): boolean {
  const [south, west, north, east] = bbox;
  return coords.some(
    ([lat, lng]) => lat >= south && lat <= north && lng >= west && lng <= east
  );
}

/**
 * Fetches live OpenStreetMap cross-country ski trails (`piste:type=nordic` ways
 * and nordic/ski route relations) within the hub's bounding box.
 * Uses `out body geom;` so relation members and geometries are always returned.
 */
export async function fetchHubTrails(
  hub: SkiAreaHub,
  signal?: AbortSignal
): Promise<TrailSegment[]> {
  try {
    const clubTrails = await fetchOfficialClubTrails(hub.id, signal);
    if (clubTrails && clubTrails.length > 0) {
      return clubTrails;
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // Fall back cleanly to Overpass if the club feed is temporarily unreachable
  }

  const cacheKey = `osm_trails_v5_${hub.id}`;
  const cached = getCached<TrailSegment[]>(cacheKey);
  if (cached) return cached;

  return dedupeInflight(cacheKey, async () => {
    const [south, west, north, east] = hub.bbox;
    const query = `[out:json][timeout:18];(way["piste:type"="nordic"](${south},${west},${north},${east});relation["piste:type"="nordic"](${south},${west},${north},${east});relation["route"="ski"](${south},${west},${north},${east}););out body geom;`;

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
      const elements = data.elements ?? [];

      const wayMap = new Map<number, OverpassElement>();
      for (const el of elements) {
        if (el.type === 'way' && Array.isArray(el.geometry) && el.geometry.length >= 2) {
          wayMap.set(el.id, el);
        }
      }

      const relationTrails: TrailSegment[] = [];
      const coveredWayIds = new Set<number>();

      // Phase 1: Assemble complete named OSM route relations
      for (const el of elements) {
        if (el.type !== 'relation') continue;
        const rTags = el.tags ?? {};
        const rName = (
          rTags['piste:name'] ||
          rTags.name ||
          rTags['piste:ref'] ||
          ''
        ).trim();
        if (!rName) continue;

        const seenMemberWays = new Set<number>();
        const memberCoordsList: [number, number][][] = [];
        const memberIds: number[] = [];
        let inBoxKm = 0;
        let totalGeomKm = 0;

        let inferredDiff = parseDifficulty(rTags['piste:difficulty']);
        if (inferredDiff === 'unknown') {
          inferredDiff = parseColourDifficulty(rTags);
        }
        let maxMemberDiff: TrailDifficulty = 'unknown';
        let inferredStyle = parseStyle(rTags['piste:grooming']);
        let memberLitCount = 0;
        const relLit = rTags.lit === 'yes' || rTags['piste:lit'] === 'yes';
        const relStatus = parseOsmStatus(rTags);
        let memberStatus: 'open' | 'closed' | 'unknown' = 'unknown';

        for (const member of el.members ?? []) {
          if (member.type !== 'way' || seenMemberWays.has(member.ref)) continue;
          const wayEl = wayMap.get(member.ref);
          const pts = toValidCoords(wayEl?.geometry ?? member.geometry);
          if (pts.length < 2) continue;

          seenMemberWays.add(member.ref);
          const segKm = polylineLengthKm(pts);
          totalGeomKm += segKm;
          if (wayMap.has(member.ref) || segmentIntersectsBbox(pts, hub.bbox)) {
            inBoxKm += segKm;
          }
          memberCoordsList.push(pts);
          memberIds.push(member.ref);

          const wTags = wayEl?.tags;
          if (wTags) {
            inferredStyle = mergeStyle(inferredStyle, parseStyle(wTags['piste:grooming']));
            const wDiff = parseDifficulty(wTags['piste:difficulty']);
            if (
              wDiff === 'hard' ||
              (wDiff === 'medium' && maxMemberDiff !== 'hard') ||
              (wDiff === 'easy' && maxMemberDiff === 'unknown')
            ) {
              maxMemberDiff = wDiff;
            }
            if (wTags.lit === 'yes' || wTags['piste:lit'] === 'yes') {
              memberLitCount += 1;
            }
            const wStatus = parseOsmStatus(wTags);
            if (wStatus === 'closed') memberStatus = 'closed';
            else if (wStatus === 'open' && memberStatus !== 'closed') memberStatus = 'open';
          }
        }

        if (memberCoordsList.length === 0) continue;
        // Skip external routes that merely graze the edge of this hub's bounding box
        if (inBoxKm < MIN_TRAIL_KM && totalGeomKm > 0 && inBoxKm / totalGeomKm < 0.35) {
          continue;
        }

        const chains = mergeCoordChains(memberCoordsList);
        const roundedKm = Math.round(totalGeomKm * 100) / 100;
        if (roundedKm < MIN_TRAIL_KM) continue;

        memberIds.forEach((id) => coveredWayIds.add(id));

        const finalDiff = inferredDiff !== 'unknown' ? inferredDiff : maxMemberDiff;
        const finalLit =
          relLit || (memberIds.length > 0 && memberLitCount >= memberIds.length * 0.5);
        const finalStatus = relStatus !== 'unknown' ? relStatus : memberStatus;

        relationTrails.push({
          id: `rel-${el.id}`,
          name: rName,
          isUnnamed: false,
          difficulty: finalDiff,
          style: inferredStyle,
          lit: finalLit,
          lengthKm: roundedKm,
          coords: chains[0],
          extraCoords: chains.length > 1 ? chains.slice(1) : undefined,
          osmStatus: finalStatus,
        });
      }

      // Phase 2: Merge remaining non-relation ways cleanly
      const leftoverRaw: TrailSegment[] = [];
      for (const el of wayMap.values()) {
        if (coveredWayIds.has(el.id)) continue;
        const coords = toValidCoords(el.geometry);
        if (coords.length < 2) continue;
        const tags = el.tags ?? {};

        // Ignore summer road refs/names (e.g. cantonal highway ref "1205" or "230.1")
        const name = (
          tags['piste:name'] ||
          tags['piste:ref'] ||
          (!tags.highway ? tags.name || tags.ref : '') ||
          ''
        ).trim();

        const explicitLen = tags.distance ? parseFloat(tags.distance) : NaN;
        const lengthKm =
          !Number.isNaN(explicitLen) && explicitLen > 0 && explicitLen < 120
            ? explicitLen
            : Math.round(polylineLengthKm(coords) * 100) / 100;

        leftoverRaw.push({
          id: `way-${el.id}`,
          name,
          isUnnamed: name.length === 0,
          difficulty: parseDifficulty(tags['piste:difficulty']),
          style: parseStyle(tags['piste:grooming']),
          lit: tags.lit === 'yes' || tags['piste:lit'] === 'yes',
          lengthKm,
          coords,
          osmStatus: parseOsmStatus(tags),
        });
      }

      const leftoverMerged = mergeContiguousSegments(leftoverRaw).filter(
        (tr) => tr.lengthKm >= MIN_TRAIL_KM
      );

      const trails = [...relationTrails, ...leftoverMerged];

      // Sort named trails first, then longer tracks first
      trails.sort((a, b) => {
        if (a.isUnnamed !== b.isUnnamed) return a.isUnnamed ? 1 : -1;
        return b.lengthKm - a.lengthKm;
      });

      const capped = trails.slice(0, 120);
      setCached(cacheKey, capped, TRAILS_TTL_MS);
      return capped;
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      lastErr = err as Error;
    }
  }

    throw lastErr ?? new Error('Unable to load trails from Overpass API');
  });
}

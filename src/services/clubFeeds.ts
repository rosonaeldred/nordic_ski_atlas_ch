import type {TrailDifficulty, TrailSegment, TrailStyle} from '../types';
import {polylineLengthKm} from '../utils/format';
import {dedupeInflight, getCached, setCached} from './cache';

const CLUB_FEED_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface LzgSector {
  id: number;
  name: string;
  klassisch?: string;
  skating?: string;
  bemerkung?: string;
  km?: string | number;
  schwierigkeit?: string;
  hoehendifferenz?: string | number;
}

interface LzgStatusResponse {
  updatedAt?: string;
  sectors?: LzgSector[];
}

function mapLzgDifficulty(raw: string | undefined): TrailDifficulty {
  const v = (raw ?? '').toLowerCase().trim();
  if (v === 'einfach' || v === 'leicht' || v === 'easy') return 'easy';
  if (v === 'mittel' || v === 'medium') return 'medium';
  if (v === 'schwer' || v === 'hard') return 'hard';
  return 'unknown';
}

function isLzgClosed(status: string | undefined): boolean {
  const v = (status ?? '').toLowerCase().trim();
  return !v || v === 'geschlossen' || v === 'zu' || v === 'closed';
}

function mapLzgStyle(klassisch: string | undefined, skating: string | undefined): TrailStyle {
  const cOpen = !isLzgClosed(klassisch);
  const sOpen = !isLzgClosed(skating);
  if (cOpen && sOpen) return 'both';
  if (cOpen) return 'classic';
  if (sOpen) return 'skating';
  // If both closed, preserve typical dual grooming if values exist
  if (klassisch && skating) return 'both';
  return 'unknown';
}

function parseGpxTrackCoords(xmlText: string): [number, number][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const trkpts = Array.from(doc.getElementsByTagName('trkpt'));
  const rawPts =
    trkpts.length >= 2 ? trkpts : Array.from(doc.getElementsByTagName('rtept'));

  const all: [number, number][] = [];
  for (const pt of rawPts) {
    const lat = Number(pt.getAttribute('lat'));
    const lon = Number(pt.getAttribute('lon'));
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      all.push([lat, lon]);
    }
  }
  if (all.length <= 240) return all;

  const stride = Math.ceil(all.length / 240);
  const sampled: [number, number][] = [];
  for (let i = 0; i < all.length; i += stride) {
    sampled.push(all[i]);
  }
  const last = all[all.length - 1];
  const prev = sampled[sampled.length - 1];
  if (prev[0] !== last[0] || prev[1] !== last[1]) {
    sampled.push(last);
  }
  return sampled;
}

/**
 * Fetches live official sector status and GPX tracks for Langlaufzentrum Gantrisch (lzg.ch).
 * Hosted on GitHub Pages with Access-Control-Allow-Origin: *.
 */
async function fetchGantrischLzgTrails(signal?: AbortSignal): Promise<TrailSegment[]> {
  const cacheKey = 'club_feed_gantrisch_v1';
  const cached = getCached<TrailSegment[]>(cacheKey);
  if (cached) return cached;

  return dedupeInflight(cacheKey, async () => {
    const base = 'https://biketom64.github.io/lzg-loipen-gpx/';
    const statusRes = await fetch(`${base}status.json`, {signal});
    if (!statusRes.ok) {
      throw new Error(`LZG status HTTP ${statusRes.status}`);
    }
    const statusJson = (await statusRes.json()) as LzgStatusResponse;
    const sectors = statusJson.sectors ?? [];
    if (sectors.length === 0) {
      throw new Error('LZG status returned 0 sectors');
    }

    const gpxTexts = await Promise.all(
      sectors.map(async (sec) => {
        try {
          const res = await fetch(`${base}LZG-Sektor${sec.id}.gpx`, {signal});
          if (!res.ok) return '';
          return await res.text();
        } catch {
          return '';
        }
      })
    );

    const trails: TrailSegment[] = sectors.map((sec, idx) => {
      const coords = gpxTexts[idx] ? parseGpxTrackCoords(gpxTexts[idx]) : [];
      const cClosed = isLzgClosed(sec.klassisch);
      const sClosed = isLzgClosed(sec.skating);
      const isOpen = !cClosed || !sClosed;

      const kmNum = Number(sec.km);
      const lengthKm =
        Number.isFinite(kmNum) && kmNum > 0
          ? kmNum
          : Math.round(polylineLengthKm(coords) * 10) / 10;

      const notes: string[] = [];
      if (sec.klassisch && sec.skating && sec.klassisch === sec.skating && isOpen) {
        notes.push(sec.klassisch);
      } else if (isOpen) {
        if (sec.klassisch && !cClosed) notes.push(`Classic: ${sec.klassisch}`);
        if (sec.skating && !sClosed) notes.push(`Skating: ${sec.skating}`);
      }
      const remark = (sec.bemerkung ?? '').trim();
      if (remark && remark !== '-') {
        notes.push(remark);
      }

      // Clean prefix like "Sektor Blockhaus: " slightly for compact display while keeping full identity
      const cleanName = sec.name.replace(/^Sektor\s+/i, '').trim();

      return {
        id: `lzg-sektor-${sec.id}`,
        name: cleanName,
        isUnnamed: false,
        difficulty: mapLzgDifficulty(sec.schwierigkeit),
        style: mapLzgStyle(sec.klassisch, sec.skating),
        lit: false,
        lengthKm,
        coords,
        osmStatus: isOpen ? 'open' : 'closed',
        source: 'club_feed',
        sourceLabel: 'lzg.ch',
        conditionNote: notes.join(' · ') || undefined,
        updatedAt: statusJson.updatedAt,
      };
    });

    setCached(cacheKey, trails, CLUB_FEED_TTL_MS);
    return trails;
  });
}

const CLUB_FEED_HANDLERS: Record<string, (signal?: AbortSignal) => Promise<TrailSegment[]>> = {
  'gantrisch-gurnigel': fetchGantrischLzgTrails,
};

export function hasOfficialClubFeed(hubId: string): boolean {
  return hubId in CLUB_FEED_HANDLERS;
}

export async function fetchOfficialClubTrails(
  hubId: string,
  signal?: AbortSignal
): Promise<TrailSegment[] | null> {
  const loader = CLUB_FEED_HANDLERS[hubId];
  if (!loader) return null;
  return loader(signal);
}

import type {SkiAreaHub, SnowEstimate} from '../types';
import {dedupeInflight, getCached, setCached} from './cache';

const SNOW_TTL_MS = 60 * 60 * 1000; // 60 minutes (matches hourly model updates)

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    snow_depth?: number; // meters
    time?: string;
  };
  hourly?: {
    snowfall?: number[]; // cm per hour
  };
}

/**
 * Fetches live model snow depth, 2m temperature, and 48h fresh snowfall forecast
 * for ALL Swiss ski area hubs in a single CORS-enabled Open-Meteo batch request.
 * Clearly tagged as `open_meteo_model` (ambient model estimate, not official groomed depth).
 */
export async function fetchAllSnowEstimates(
  hubs: SkiAreaHub[]
): Promise<Record<string, SnowEstimate>> {
  const cacheKey = 'open_meteo_all_hubs_v1';
  const cached = getCached<Record<string, SnowEstimate>>(cacheKey);
  if (cached) return cached;

  return dedupeInflight(cacheKey, async () => {
    const lats = hubs.map((h) => h.lat.toFixed(4)).join(',');
    const lngs = hubs.map((h) => h.lng.toFixed(4)).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,snow_depth&hourly=snowfall&forecast_days=2&timezone=Europe%2FZurich`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Open-Meteo request failed (${res.status})`);
    }
    const raw = (await res.json()) as OpenMeteoResponse | OpenMeteoResponse[];
    const list = Array.isArray(raw) ? raw : [raw];

    const out: Record<string, SnowEstimate> = {};
    hubs.forEach((hub, idx) => {
      const entry = list[idx];
      if (!entry) return;
      const rawDepthM = entry.current?.snow_depth ?? 0;
      const depthCm = Math.max(0, Math.round(rawDepthM * 100));
      const tempC = Math.round((entry.current?.temperature_2m ?? 0) * 10) / 10;
      const snowfallArr = entry.hourly?.snowfall ?? [];
      const fresh48h = Math.round(
        snowfallArr.reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0)
      );
      out[hub.id] = {
        snowDepthCm: depthCm,
        temperatureC: tempC,
        freshSnow48hCm: fresh48h,
        updatedAt: entry.current?.time ?? new Date().toISOString(),
        source: 'open_meteo_model',
      };
    });

    setCached(cacheKey, out, SNOW_TTL_MS);
    return out;
  });
}

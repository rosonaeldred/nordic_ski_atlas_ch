import type {ElevationPoint} from '../types';
import {haversineKm, wgs84ToLv95} from '../utils/format';
import {dedupeInflight, getCached, setCached} from './cache';

const ELEV_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (terrain rarely changes)

interface SwisstopoProfileSample {
  dist: number; // meters
  alts: {
    COMB?: number;
    DTM2?: number;
    DTM25?: number;
  };
  easting: number;
  northing: number;
}

export interface ElevationSummary {
  points: ElevationPoint[];
  gainM: number;
  lossM: number;
  minEleM: number;
  maxEleM: number;
}

function downsampleCoords(coords: [number, number][], maxPoints: number): [number, number][] {
  if (coords.length <= maxPoints) return coords;
  const out: [number, number][] = [];
  const step = (coords.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i++) {
    out.push(coords[Math.round(i * step)]);
  }
  return out;
}

/**
 * Fetches true terrain elevation profile from Swisstopo's official DEM REST service
 * (api3.geo.admin.ch/rest/services/profile.json) using LV95 coordinates.
 */
export async function fetchTrailElevation(
  trailId: string,
  coords: [number, number][]
): Promise<ElevationSummary> {
  const cacheKey = `elev_v1_${trailId}`;
  const cached = getCached<ElevationSummary>(cacheKey);
  if (cached) return cached;

  return dedupeInflight(cacheKey, async () => {
    const simplified = downsampleCoords(coords, 28);
    const lv95Coords = simplified.map(([lat, lng]) => wgs84ToLv95(lat, lng));
    const geom = JSON.stringify({
      type: 'LineString',
      coordinates: lv95Coords,
    });

    const url = `https://api3.geo.admin.ch/rest/services/profile.json?geom=${encodeURIComponent(geom)}&sr=2056&nb_points=60`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Swisstopo elevation HTTP ${res.status}`);
    }
    const samples = (await res.json()) as SwisstopoProfileSample[];
    if (!Array.isArray(samples) || samples.length < 2) {
      throw new Error('Empty elevation profile');
    }

    // Match approximate lat/lng along original simplified polyline by proportional distance
    const cumKm: number[] = [0];
    for (let i = 1; i < simplified.length; i++) {
      cumKm.push(
        cumKm[i - 1] +
          haversineKm(simplified[i - 1][0], simplified[i - 1][1], simplified[i][0], simplified[i][1])
      );
    }
    const totalKm = cumKm[cumKm.length - 1] || 1;
    const maxSampleDist = samples[samples.length - 1].dist || 1;

    function interpolateLatLng(frac: number): [number, number] {
      const targetKm = frac * totalKm;
      for (let i = 1; i < cumKm.length; i++) {
        if (cumKm[i] >= targetKm) {
          const span = cumKm[i] - cumKm[i - 1] || 1;
          const local = (targetKm - cumKm[i - 1]) / span;
          return [
            simplified[i - 1][0] + (simplified[i][0] - simplified[i - 1][0]) * local,
            simplified[i - 1][1] + (simplified[i][1] - simplified[i - 1][1]) * local,
          ];
        }
      }
      return simplified[simplified.length - 1];
    }

    let gainM = 0;
    let lossM = 0;
    let minEleM = Infinity;
    let maxEleM = -Infinity;

    const points: ElevationPoint[] = samples.map((s, idx) => {
      const ele = s.alts?.COMB ?? s.alts?.DTM2 ?? s.alts?.DTM25 ?? 0;
      const distKm = s.dist / 1000;
      const [lat, lng] = interpolateLatLng(s.dist / maxSampleDist);
      if (ele < minEleM) minEleM = ele;
      if (ele > maxEleM) maxEleM = ele;
      if (idx > 0) {
        const prevEle =
          samples[idx - 1].alts?.COMB ??
          samples[idx - 1].alts?.DTM2 ??
          samples[idx - 1].alts?.DTM25 ??
          ele;
        const diff = ele - prevEle;
        if (diff > 0) gainM += diff;
        else lossM += Math.abs(diff);
      }
      return {
        distKm: Math.round(distKm * 100) / 100,
        eleM: Math.round(ele),
        lat,
        lng,
      };
    });

    const summary: ElevationSummary = {
      points,
      gainM: Math.round(gainM),
      lossM: Math.round(lossM),
      minEleM: Math.round(minEleM),
      maxEleM: Math.round(maxEleM),
    };

    setCached(cacheKey, summary, ELEV_TTL_MS);
    return summary;
  });
}

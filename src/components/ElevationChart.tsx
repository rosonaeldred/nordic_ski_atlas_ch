import {useState} from 'react';
import type {ElevationPoint} from '../types';
import type {Translations} from '../i18n/translations';
import {formatMeters} from '../utils/format';

interface ElevationChartProps {
  points: ElevationPoint[];
  gainM: number;
  lossM: number;
  minEleM: number;
  maxEleM: number;
  t: Translations;
  onHoverPoint: (point: ElevationPoint | null) => void;
}

export function ElevationChart({
  points,
  gainM,
  lossM,
  minEleM,
  maxEleM,
  t,
  onHoverPoint,
}: ElevationChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length < 2) return null;

  const width = 320;
  const height = 112;
  const padL = 42;
  const padR = 10;
  const padT = 10;
  const padB = 22;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxDist = points[points.length - 1].distKm || 1;
  const eleSpan = Math.max(20, maxEleM - minEleM);
  const eleMin = minEleM - eleSpan * 0.08;
  const eleMax = maxEleM + eleSpan * 0.08;

  const xOf = (distKm: number) => padL + (distKm / maxDist) * innerW;
  const yOf = (eleM: number) => padT + innerH - ((eleM - eleMin) / (eleMax - eleMin)) * innerH;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.distKm).toFixed(1)} ${yOf(p.eleM).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xOf(maxDist).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${padL} ${(padT + innerH).toFixed(1)} Z`;

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const targetDist = Math.max(0, Math.min(maxDist, ((relX - padL) / innerW) * maxDist));
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < points.length; i++) {
      const diff = Math.abs(points[i].distKm - targetDist);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
    onHoverPoint(points[bestIdx]);
  };

  const handleLeave = () => {
    setHoverIdx(null);
    onHoverPoint(null);
  };

  const active = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-[#475569]">
        <span className="font-mono-tabular">
          {t.elevationGain} <strong className="text-[#0F172A]">+{gainM} m</strong>
          {' · '}
          {t.elevationLoss} <strong className="text-[#0F172A]">-{lossM} m</strong>
        </span>
        {active && (
          <span className="font-mono-tabular text-[#0B5CAD] font-medium">
            {active.distKm.toFixed(2)} km · {formatMeters(active.eleM)}
          </span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md cursor-crosshair select-none"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        role="img"
        aria-label={t.elevationProfileHeading}
      >
        <defs>
          <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B5CAD" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0B5CAD" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((frac) => {
          const y = padT + innerH * frac;
          const val = Math.round(eleMax - (eleMax - eleMin) * frac);
          return (
            <g key={frac}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              <text
                x={padL - 5}
                y={y + 3}
                textAnchor="end"
                fill="#64748B"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Area & line */}
        <path d={areaPath} fill="url(#elevFill)" />
        <path d={linePath} fill="none" stroke="#0B5CAD" strokeWidth="1.8" strokeLinejoin="round" />

        {/* X axis ticks */}
        <text
          x={padL}
          y={height - 6}
          fill="#64748B"
          fontSize="9"
          fontFamily="IBM Plex Mono, monospace"
        >
          0 km
        </text>
        <text
          x={width - padR}
          y={height - 6}
          textAnchor="end"
          fill="#64748B"
          fontSize="9"
          fontFamily="IBM Plex Mono, monospace"
        >
          {maxDist.toFixed(1)} km
        </text>

        {/* Interactive hover dot & vertical crosshair */}
        {active && (
          <g>
            <line
              x1={xOf(active.distKm)}
              x2={xOf(active.distKm)}
              y1={padT}
              y2={padT + innerH}
              stroke="#0B5CAD"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <circle
              cx={xOf(active.distKm)}
              cy={yOf(active.eleM)}
              r="3.5"
              fill="#0B5CAD"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>
      <p className="text-[10px] text-[#64748B]">{t.elevationSourceNote}</p>
    </div>
  );
}

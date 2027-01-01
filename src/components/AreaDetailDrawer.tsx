import {useEffect, useState} from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Star,
  TramFront,
  X,
} from 'lucide-react';
import type {
  ElevationPoint,
  Language,
  SkiAreaHub,
  SnowEstimate,
  TrailSegment,
  TransitEstimate,
} from '../types';
import type {Translations} from '../i18n/translations';
import type {ElevationSummary} from '../services/elevationApi';
import {getSchoolsForHub, SWISS_SKI_SCHOOL_DIRECTORY} from '../data/skiSchools';
import {
  computeTrailStatus,
  formatAltitudeBand,
  formatDuration,
  formatTimeHHMM,
  formatTransfers,
  inferAreaStatus,
} from '../utils/format';
import {ElevationChart} from './ElevationChart';

interface AreaDetailDrawerProps {
  t: Translations;
  lang: Language;
  hub: SkiAreaHub;
  transit?: TransitEstimate;
  snow?: SnowEstimate;
  trails: TrailSegment[];
  trailsLoading: boolean;
  trailsError: string | null;
  selectedTrailId: string | null;
  elevation: ElevationSummary | null;
  elevationLoading: boolean;
  elevationError: string | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
  onRetryTrails: () => void;
  onRetryTransit: () => void;
  onSelectTrail: (trailId: string) => void;
  onHoverElevationPoint: (pt: ElevationPoint | null) => void;
}

const DIFF_COLOR: Record<TrailSegment['difficulty'], string> = {
  easy: '#1D4ED8',
  medium: '#D55E00',
  hard: '#111827',
  unknown: '#94A3B8',
};

export function AreaDetailDrawer({
  t,
  lang,
  hub,
  transit,
  snow,
  trails,
  trailsLoading,
  trailsError,
  selectedTrailId,
  elevation,
  elevationLoading,
  elevationError,
  isFavorite,
  onClose,
  onToggleFavorite,
  onRetryTrails,
  onRetryTransit,
  onSelectTrail,
  onHoverElevationPoint,
}: AreaDetailDrawerProps) {
  const [expandedConn, setExpandedConn] = useState<number | null>(null);
  const [showUnnamed, setShowUnnamed] = useState(false);

  useEffect(() => {
    setExpandedConn(null);
    setShowUnnamed(false);
  }, [hub.id]);
  const areaStatus = inferAreaStatus(snow, trails);
  const osmTotalKm = trails.reduce((sum, tr) => sum + tr.lengthKm, 0);
  const trailStatuses = trails.map((tr) => computeTrailStatus(tr, snow));
  const openTrailCount = trailStatuses.filter((st) => st === 'open').length;
  const openKmTotal = trails.reduce(
    (sum, tr, idx) => (trailStatuses[idx] === 'open' ? sum + tr.lengthKm : sum),
    0
  );
  const reportedTrailCount = trails.filter(
    (tr) => tr.osmStatus === 'open' || tr.osmStatus === 'closed'
  ).length;
  const hasAnyTrailStatus = trailStatuses.some((st) => st !== 'no_report');
  const isClubFeed = trails.length > 0 && trails[0].source === 'club_feed';
  const feedSource = trails[0]?.sourceLabel ?? '';

  // Option 2: Network breakdown by difficulty and style
  const diffKm: Record<TrailSegment['difficulty'], number> = {
    easy: 0,
    medium: 0,
    hard: 0,
    unknown: 0,
  };
  const styleKm: Record<TrailSegment['style'], number> = {
    both: 0,
    classic: 0,
    skating: 0,
    unknown: 0,
  };
  let litKm = 0;
  for (const tr of trails) {
    diffKm[tr.difficulty] += tr.lengthKm;
    styleKm[tr.style] += tr.lengthKm;
    if (tr.lit) litKm += tr.lengthKm;
  }

  // Group named trails by route name (while keeping individual club sectors unmerged)
  const namedGroups = (() => {
    if (isClubFeed) {
      return trails.map((tr, idx) => ({
        key: tr.id,
        primaryId: tr.id,
        ids: [tr.id],
        name: tr.name,
        difficulty: tr.difficulty,
        style: tr.style,
        lit: tr.lit,
        lengthKm: tr.lengthKm,
        status: trailStatuses[idx],
        conditionNote: tr.conditionNote,
      }));
    }
    const map = new Map<
      string,
      {
        key: string;
        primaryId: string;
        ids: string[];
        name: string;
        difficulty: TrailSegment['difficulty'];
        style: TrailSegment['style'];
        lit: boolean;
        lengthKm: number;
        status: ReturnType<typeof computeTrailStatus>;
        conditionNote?: string;
        longestKm: number;
      }
    >();
    trails.forEach((tr, idx) => {
      if (tr.isUnnamed) return;
      const k = `${tr.name.toLowerCase()}__${tr.difficulty}`;
      const existing = map.get(k);
      const st = trailStatuses[idx];
      if (!existing) {
        map.set(k, {
          key: k,
          primaryId: tr.id,
          ids: [tr.id],
          name: tr.name,
          difficulty: tr.difficulty,
          style: tr.style,
          lit: tr.lit,
          lengthKm: tr.lengthKm,
          status: st,
          conditionNote: tr.conditionNote,
          longestKm: tr.lengthKm,
        });
      } else {
        existing.ids.push(tr.id);
        existing.lengthKm += tr.lengthKm;
        existing.lit = existing.lit || tr.lit;
        if (tr.lengthKm > existing.longestKm) {
          existing.longestKm = tr.lengthKm;
          existing.primaryId = tr.id;
          if (tr.difficulty !== 'unknown') existing.difficulty = tr.difficulty;
          if (tr.style !== 'unknown') existing.style = tr.style;
        }
        if (st === 'open') existing.status = 'open';
      }
    });
    return Array.from(map.values());
  })();

  const unnamedTrails = isClubFeed ? [] : trails.filter((tr) => tr.isUnnamed);
  const unnamedKm = unnamedTrails.reduce((s, tr) => s + tr.lengthKm, 0);

  const includesCableway =
    transit?.connections?.some((c) => c.includesCableway) ?? false;

  return (
    <aside className="w-full lg:w-[400px] lg:shrink-0 h-full bg-white border-l border-[#E2E8F0] flex flex-col overflow-hidden shadow-sm z-[480]">
      {/* Drawer Header */}
      <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold text-[#0F172A] truncate">
              {hub.name}
            </h2>
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? t.removeFavoriteLabel : t.addFavoriteLabel}
              className="text-[#CBD5E1] hover:text-[#D97706] cursor-pointer shrink-0"
            >
              <Star
                className="w-4 h-4"
                fill={isFavorite ? '#D97706' : 'none'}
                stroke={isFavorite ? '#D97706' : 'currentColor'}
              />
            </button>
          </div>
          <p className="text-xs text-[#475569] mt-0.5 font-mono-tabular">
            {hub.canton} · {t.regions[hub.region]} · {formatAltitudeBand(hub.minAltM, hub.maxAltM)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeDrawer}
          className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto thin-scroll divide-y divide-[#E2E8F0]">
        {/* Section 1: Quick Live Links — InfoSnow first (distinct color), then Official report & Live webcam */}
        <section className="p-4 space-y-2">
          {hub.infosnowId && (
            <a
              href={`https://infosnow.ch/portal/?lang=${lang}&saison=1&p=${hub.infosnowId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#6D28D9] border border-[#5B21B6] rounded-md hover:bg-[#5B21B6] transition-colors whitespace-nowrap shadow-xs"
            >
              {t.infosnowButtonLabel}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={hub.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E40AF] bg-white border border-[#1E40AF]/40 rounded-md hover:bg-[#EFF6FF] transition-colors whitespace-nowrap"
            >
              {t.officialReport}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={hub.webcamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-[#475569]" />
              {t.liveWebcam}
            </a>
          </div>
        </section>

        {/* Section 2: Snow & Conditions */}
        <section className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.snowAndConditions}
            </h3>
            {areaStatus !== 'no_report' && (
              <span
                className={`text-[11px] font-medium ${
                  areaStatus === 'likely_closed_no_snow'
                    ? 'text-[#B45309]'
                    : areaStatus === 'open'
                      ? 'text-[#1E40AF]'
                      : 'text-[#475569]'
                }`}
              >
                {t.statuses[areaStatus]}
              </span>
            )}
          </div>

          {snow && (
            <div className="grid grid-cols-3 gap-2 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-2.5">
              <div>
                <div className="text-[10px] text-[#64748B]">{t.snowModelShort}</div>
                <div className="text-sm font-mono-tabular font-semibold text-[#0F172A]">
                  {snow.snowDepthCm} cm
                </div>
              </div>
              <div className="border-x border-[#E2E8F0]">
                <div className="text-[10px] text-[#64748B]">{t.tempLabel}</div>
                <div className="text-sm font-mono-tabular font-semibold text-[#0F172A]">
                  {snow.temperatureC > 0 ? `+${snow.temperatureC}` : snow.temperatureC}°C
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#64748B]">{t.forecast48hLabel}</div>
                <div className="text-sm font-mono-tabular font-semibold text-[#0F172A]">
                  {snow.freshSnow48hCm} cm
                </div>
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#64748B] leading-snug">
            {t.modelEstimateDisclaimer}
          </p>

          {hub.hasSnowmaking && (
            <div className="text-[11px] text-[#0F172A] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md px-2.5 py-2 leading-snug">
              <strong>{t.snowmakingNoteTitle}:</strong>{' '}
              {hub.snowmakingNote}
            </div>
          )}
        </section>

        {/* Section 3: Public Transit (ÖPNV) & Lift / Seilbahn Access */}
        <section className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.opnvConnections}
            </h3>
            <span className="text-[10px] text-[#64748B]">→ {hub.transitStop}</span>
          </div>

          {transit?.status === 'loading' && (
            <div className="space-y-1.5">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-9 bg-[#F1F5F9] rounded-md animate-pulse"
                />
              ))}
            </div>
          )}

          {transit?.status === 'error' && (
            <div className="p-2.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex items-center justify-between gap-2 text-xs text-[#991B1B]">
              <span>{t.transitBusyRetry}</span>
              <button
                type="button"
                onClick={onRetryTransit}
                className="inline-flex items-center gap-1 font-medium underline cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                {t.retryShort}
              </button>
            </div>
          )}

          {transit?.status === 'ok' && transit.connections.length > 0 && (
            <div className="space-y-1.5">
              {transit.connections.slice(0, 3).map((conn, idx) => {
                const isOpen = expandedConn === idx;
                return (
                  <div
                    key={`${conn.departureIso}-${idx}`}
                    className="border border-[#E2E8F0] rounded-md overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedConn(isOpen ? null : idx)}
                      className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-mono-tabular font-semibold text-[#0F172A]">
                          {formatTimeHHMM(conn.departureIso)} →{' '}
                          {formatTimeHHMM(conn.arrivalIso)}
                          <span className="text-[#475569] font-normal">
                            {' · '}
                            {formatDuration(conn.durationMinutes)}
                            {' · '}
                            {formatTransfers(conn.transfers, t)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {conn.products.join(', ')}
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-3 py-2 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-1.5 text-[11px]">
                        {conn.legs.map((leg, lIdx) => (
                          <div
                            key={lIdx}
                            className="flex items-start justify-between gap-2 text-[#334155]"
                          >
                            <div className="min-w-0">
                              <span className="font-mono-tabular font-medium text-[#0F172A]">
                                {leg.isWalk
                                  ? t.walkLeg
                                  : `${leg.category}${leg.number ? ` ${leg.number}` : ''}`}
                              </span>
                              {' · '}
                              <span>
                                {leg.departureName} → {leg.arrivalName}
                              </span>
                            </div>
                            <span className="font-mono-tabular text-[#64748B] shrink-0">
                              {formatTimeHHMM(leg.departureTime)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Cableway / Gondola / Seilbahn Callout */}
          {hub.liftInfo && (
            <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <TramFront className="w-3.5 h-3.5 text-[#1E40AF]" />
                  {hub.accessType === 'lift_required'
                    ? t.liftCalloutTitleRequired
                    : t.liftCalloutTitleOptional}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#475569]">
                  {t.liftRideApprox(hub.liftInfo.rideMinutes)}
                </span>
              </div>
              <p className="text-[11px] text-[#334155] leading-relaxed">
                <strong>{hub.liftInfo.name}</strong> — {hub.liftInfo.note}{' '}
                {includesCableway ? t.liftIncludedInApi : t.liftNotIncludedNote}
              </p>
              <a
                href={hub.liftInfo.scheduleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E40AF] hover:underline"
              >
                {t.liftScheduleLink}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </section>

        {/* Section 2b: Lessons & Camps (static seasonal list + direct ski school links) */}
        <section className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.lessonsHeading}
            </h3>
          </div>
          {(() => {
            const schools = getSchoolsForHub(hub.id);
            if (schools.length === 0) {
              return (
                <div className="text-xs text-[#475569] space-y-1.5">
                  <p>{t.lessonCheckSite}</p>
                  <a
                    href={SWISS_SKI_SCHOOL_DIRECTORY.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0B5CAD] hover:underline"
                  >
                    {t.lessonDirectoryFallback}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              );
            }
            return (
              <div className="space-y-2">
                {schools.map((sc) => {
                  const offerings = [
                    sc.privateLessons ? t.lessonPrivate : null,
                    sc.groupLessons ? t.lessonGroup : null,
                    sc.camps ? t.lessonCamps : null,
                  ].filter(Boolean);
                  return (
                    <div
                      key={sc.name}
                      className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {sc.name}
                        </span>
                        <a
                          href={sc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0B5CAD] hover:underline shrink-0 whitespace-nowrap"
                        >
                          {t.openSchoolLink}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="text-[11px] text-[#475569]">
                        {offerings.length > 0
                          ? offerings.join(' · ')
                          : t.lessonCheckSite}
                      </div>
                      {sc.note && (
                        <p className="text-[11px] text-[#64748B] leading-snug">
                          {sc.note}
                        </p>
                      )}
                    </div>
                  );
                })}
                <p className="text-[10px] text-[#64748B]">
                  {t.lessonsStaticNote}
                </p>
              </div>
            );
          })()}
        </section>

        {/* Section 3: Swisstopo Elevation Profile (loaded when a trail is selected) */}
        <section className="p-4 space-y-2">
          <h3 className="text-xs font-semibold text-[#0F172A]">
            {t.elevationProfileHeading}
          </h3>
          {!selectedTrailId && (
            <p className="text-xs text-[#64748B]">{t.elevationHint}</p>
          )}
          {selectedTrailId && elevationLoading && (
            <div className="h-28 bg-[#F1F5F9] rounded-md animate-pulse flex items-center justify-center text-xs text-[#64748B]">
              {t.elevationLoading}
            </div>
          )}
          {selectedTrailId && elevationError && !elevationLoading && (
            <p className="text-xs text-[#B45309]">{t.elevationError}</p>
          )}
          {selectedTrailId && elevation && !elevationLoading && (
            <ElevationChart
              points={elevation.points}
              gainM={elevation.gainM}
              lossM={elevation.lossM}
              minEleM={elevation.minEleM}
              maxEleM={elevation.maxEleM}
              t={t}
              onHoverPoint={onHoverElevationPoint}
            />
          )}
        </section>

        {/* Section 4: Network Breakdown + Official Sectors / Mapped Trails */}
        <section className="p-4 space-y-2.5">
          <div className="space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                {isClubFeed
                  ? t.officialTrailsHeading(trails.length, feedSource)
                  : t.trailsHeading(trails.length)}
              </h3>
              {!trailsLoading && reportedTrailCount > 0 && (
                <span className="text-[11px] font-mono-tabular font-medium text-[#1E40AF]">
                  {isClubFeed
                    ? t.openSectorsSummary(openTrailCount, trails.length, feedSource)
                    : t.openTrailsSummary(openTrailCount, trails.length)}
                </span>
              )}
            </div>
            {!trailsLoading && trails.length > 0 && (
              <p className="text-[11px] text-[#64748B] font-mono-tabular">
                {isClubFeed
                  ? t.feedMetaNote(openKmTotal.toFixed(1), osmTotalKm.toFixed(1), feedSource)
                  : t.osmReferenceNote(osmTotalKm.toFixed(1), hub.catalogTotalKm)}
              </p>
            )}
          </div>

          {!trailsLoading && trails.length > 0 && osmTotalKm > 0 && (
            <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-2">
              <div className="h-2 rounded-full overflow-hidden flex bg-[#E2E8F0]">
                {(['easy', 'medium', 'hard', 'unknown'] as const).map((dk) => {
                  const pct = (diffKm[dk] / osmTotalKm) * 100;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={dk}
                      style={{width: `${pct}%`, backgroundColor: DIFF_COLOR[dk]}}
                      title={`${t.difficulties[dk]}: ${diffKm[dk].toFixed(1)} km`}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#334155] font-mono-tabular">
                {(['easy', 'medium', 'hard', 'unknown'] as const).map((dk) => {
                  if (diffKm[dk] <= 0) return null;
                  return (
                    <span key={dk} className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{backgroundColor: DIFF_COLOR[dk]}}
                      />
                      <span>{t.difficulties[dk]}</span>
                      <span className="font-semibold text-[#0F172A]">
                        {diffKm[dk].toFixed(1)} km
                      </span>
                    </span>
                  );
                })}
              </div>
              {(styleKm.both > 0 || styleKm.classic > 0 || styleKm.skating > 0 || litKm > 0) && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-[#64748B] font-mono-tabular pt-1 border-t border-[#E2E8F0]">
                  {(['both', 'classic', 'skating'] as const).map((sk) =>
                    styleKm[sk] > 0 ? (
                      <span key={sk}>
                        {t.styles[sk]}: {styleKm[sk].toFixed(1)} km
                      </span>
                    ) : null
                  )}
                  {litKm > 0 && (
                    <span>
                      {t.litShort}: {litKm.toFixed(1)} km
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {trailsLoading && (
            <div className="space-y-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-8 bg-[#F1F5F9] rounded animate-pulse" />
              ))}
            </div>
          )}

          {trailsError && !trailsLoading && (
            <div className="p-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-md flex items-center justify-between gap-2 text-xs text-[#92400E]">
              <span>{t.overpassBusyError}</span>
              <button
                type="button"
                onClick={onRetryTrails}
                className="font-medium underline cursor-pointer shrink-0"
              >
                {t.retryTrails}
              </button>
            </div>
          )}

          {!trailsLoading && !trailsError && trails.length === 0 && (
            <p className="text-xs text-[#64748B]">{t.noOsmTrails}</p>
          )}

          {!trailsLoading && trails.length > 0 && (
            <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
              <table className="w-full text-[11px] border-collapse">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="text-left font-medium px-2.5 py-1.5">{t.colTrail}</th>
                    <th className="text-left font-medium px-1.5 py-1.5">{t.colDiff}</th>
                    <th className={`text-right font-medium py-1.5 ${hasAnyTrailStatus ? 'px-1.5' : 'px-2.5'}`}>
                      {t.colDist}
                    </th>
                    {hasAnyTrailStatus && (
                      <th className="text-right font-medium px-2.5 py-1.5">{t.colStatus}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {namedGroups.map((grp) => {
                    const isSel = selectedTrailId !== null && grp.ids.includes(selectedTrailId);
                    const st = grp.status;
                    return (
                      <tr
                        key={grp.key}
                        onClick={() => onSelectTrail(grp.primaryId)}
                        className={`cursor-pointer transition-colors ${
                          isSel ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <td className="px-2.5 py-1.5 text-[#0F172A] max-w-[165px]">
                          <div className="truncate font-medium" title={grp.name}>
                            {grp.name}
                          </div>
                          {(grp.conditionNote || grp.style !== 'unknown') && (
                            <div className="text-[10px] text-[#64748B] truncate">
                              {grp.conditionNote
                                ? grp.conditionNote
                                : `${t.styles[grp.style]}${grp.lit ? ` · ${t.litShort}` : ''}`}
                            </div>
                          )}
                        </td>
                        <td className="px-1.5 py-1.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-[#334155]">
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{backgroundColor: DIFF_COLOR[grp.difficulty]}}
                            />
                            {t.difficulties[grp.difficulty]}
                          </span>
                        </td>
                        <td
                          className={`py-1.5 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap ${
                            hasAnyTrailStatus ? 'px-1.5' : 'px-2.5'
                          }`}
                        >
                          {grp.lengthKm.toFixed(1)} km
                        </td>
                        {hasAnyTrailStatus && (
                          <td className="px-2.5 py-1.5 text-right whitespace-nowrap">
                            {st === 'no_report' ? (
                              <span className="text-[#94A3B8]">—</span>
                            ) : (
                              <span
                                className={
                                  st === 'likely_closed_no_snow'
                                    ? 'text-[#B45309] font-medium'
                                    : st === 'open'
                                      ? 'text-[#1E40AF] font-medium'
                                      : 'text-[#64748B]'
                                }
                              >
                                {st === 'likely_closed_no_snow'
                                  ? t.noSnowShort
                                  : t.statuses[st]}
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}

                  {unnamedTrails.length > 0 && (
                    <>
                      <tr
                        onClick={() => setShowUnnamed((v) => !v)}
                        className="bg-[#F8FAFC] hover:bg-[#F1F5F9] cursor-pointer text-[#475569]"
                      >
                        <td colSpan={hasAnyTrailStatus ? 4 : 3} className="px-2.5 py-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                            <span className="inline-flex items-center gap-1">
                              {showUnnamed ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                              {t.unnamedSegmentsGroup(unnamedTrails.length, unnamedKm.toFixed(1))}
                            </span>
                          </div>
                        </td>
                      </tr>
                      {showUnnamed &&
                        unnamedTrails.map((tr) => {
                          const isSel = tr.id === selectedTrailId;
                          const st = computeTrailStatus(tr, snow);
                          return (
                            <tr
                              key={tr.id}
                              onClick={() => onSelectTrail(tr.id)}
                              className={`cursor-pointer transition-colors ${
                                isSel ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                              }`}
                            >
                              <td className="px-2.5 py-1.5 pl-6 text-[#475569] max-w-[165px]">
                                <div className="truncate">{t.unnamedTrack}</div>
                                {tr.style !== 'unknown' && (
                                  <div className="text-[10px] text-[#64748B]">
                                    {t.styles[tr.style]}
                                    {tr.lit ? ` · ${t.litShort}` : ''}
                                  </div>
                                )}
                              </td>
                              <td className="px-1.5 py-1.5 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 text-[#334155]">
                                  <span
                                    className="w-2 h-2 rounded-xs shrink-0"
                                    style={{backgroundColor: DIFF_COLOR[tr.difficulty]}}
                                  />
                                  {t.difficulties[tr.difficulty]}
                                </span>
                              </td>
                              <td
                                className={`py-1.5 text-right font-mono-tabular text-[#0F172A] whitespace-nowrap ${
                                  hasAnyTrailStatus ? 'px-1.5' : 'px-2.5'
                                }`}
                              >
                                {tr.lengthKm.toFixed(1)} km
                              </td>
                              {hasAnyTrailStatus && (
                                <td className="px-2.5 py-1.5 text-right whitespace-nowrap">
                                  {st === 'no_report' ? (
                                    <span className="text-[#94A3B8]">—</span>
                                  ) : (
                                    <span
                                      className={
                                        st === 'likely_closed_no_snow'
                                          ? 'text-[#B45309] font-medium'
                                          : st === 'open'
                                            ? 'text-[#1E40AF] font-medium'
                                            : 'text-[#64748B]'
                                      }
                                    >
                                      {st === 'likely_closed_no_snow'
                                        ? t.noSnowShort
                                        : t.statuses[st]}
                                    </span>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                    </>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}

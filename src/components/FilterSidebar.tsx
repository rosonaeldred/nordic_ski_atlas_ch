import {useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Star,
  TramFront,
} from 'lucide-react';
import type {
  AccessType,
  DerivedStatus,
  FilterState,
  RegionKey,
  SkiAreaHub,
  SnowEstimate,
  SortKey,
  TrailDifficulty,
  TransitEstimate,
} from '../types';
import type {Translations} from '../i18n/translations';
import {
  formatAltitudeBand,
  formatDuration,
  formatTransfers,
  getTransitColor,
  inferAreaStatus,
} from '../utils/format';
import {AreaSearchInput, normalizeSearch} from './AreaSearchInput';
import {OriginSearchInput} from './OriginSearchInput';

interface RankedArea {
  hub: SkiAreaHub;
  transit?: TransitEstimate;
  snow?: SnowEstimate;
  status: DerivedStatus;
  openKm: number | null;
}

interface FilterSidebarProps {
  t: Translations;
  origin: {id: string | null; name: string; lat: number; lng: number};
  departureDate: string;
  departureTime: string;
  filters: FilterState;
  sortKey: SortKey;
  rankedAreas: RankedArea[];
  allHubs: SkiAreaHub[];
  selectedHubId: string | null;
  favorites: Set<string>;
  transitProgress: {done: number; total: number; loading: boolean};
  onChangeOrigin: (origin: {id: string | null; name: string; lat: number; lng: number}) => void;
  onChangeDepartureDate: (date: string) => void;
  onChangeDepartureTime: (time: string) => void;
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onChangeSortKey: (key: SortKey) => void;
  onSelectHub: (hubId: string) => void;
  onToggleFavorite: (hubId: string) => void;
  onRetryTransit: () => void;
}

const REGION_KEYS: RegionKey[] = [
  'jura_romandie',
  'central_bern',
  'valais',
  'graubuenden_engadin',
  'ticino',
  'eastern_ch',
];

const STATUS_KEYS: DerivedStatus[] = [
  'open',
  'likely_closed_no_snow',
  'no_report',
  'closed',
];

const DIFF_KEYS: TrailDifficulty[] = ['easy', 'medium', 'hard', 'unknown'];

const DIFF_SWATCH: Record<TrailDifficulty, string> = {
  easy: '#1D4ED8',
  medium: '#D55E00',
  hard: '#111827',
  unknown: '#94A3B8',
};

const ALT_PRESETS = [400, 1000, 1200, 1500, 1800];

export function FilterSidebar({
  t,
  origin,
  departureDate,
  departureTime,
  filters,
  sortKey,
  rankedAreas,
  allHubs,
  selectedHubId,
  favorites,
  transitProgress,
  onChangeOrigin,
  onChangeDepartureDate,
  onChangeDepartureTime,
  onUpdateFilters,
  onResetFilters,
  onChangeSortKey,
  onSelectHub,
  onToggleFavorite,
  onRetryTransit,
}: FilterSidebarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleInArray = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const hasActiveFilters =
    filters.maxTravelMin < 240 ||
    filters.minAltitudeM > 400 ||
    filters.minSnowCm > 0 ||
    filters.regions.length > 0 ||
    filters.statuses.length < STATUS_KEYS.length ||
    filters.accessTypes.length > 0 ||
    filters.difficulties.length > 0 ||
    filters.lessonFilters.length > 0 ||
    filters.openKmOnly ||
    filters.favoritesOnly ||
    filters.litOnly ||
    filters.searchText.trim().length > 0;

  const accessMode: 'all' | AccessType =
    filters.accessTypes.length === 1 ? filters.accessTypes[0] : 'all';

  return (
    <aside className="w-full lg:w-[350px] lg:shrink-0 h-full bg-white border-r border-[#E2E8F0] flex flex-col overflow-y-auto lg:overflow-hidden thin-scroll">
      {/* Compact Filters toggle on narrow viewports so the ski areas list is immediately visible */}
      <div className="lg:hidden px-4 py-2 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B5CAD] cursor-pointer"
        >
          <span>{t.filtersTitle}</span>
          {hasActiveFilters && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#0B5CAD]" />
          )}
          {mobileFiltersOpen ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
        <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
          <span className="truncate max-w-[160px]">{origin.name}</span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[#0B5CAD] hover:underline cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              {t.clearFilters}
            </button>
          )}
        </div>
      </div>

      {/* Top Origin & Core Sliders */}
      <div
        className={`${
          mobileFiltersOpen ? 'block' : 'hidden'
        } lg:block p-4 border-b border-[#E2E8F0] space-y-3 lg:shrink-0 lg:max-h-[58vh] lg:overflow-y-auto thin-scroll`}
      >
        {/* Origin station autocomplete (also surfaces matching ski areas if typed here) */}
        <OriginSearchInput
          t={t}
          valueName={origin.name}
          lat={origin.lat}
          lng={origin.lng}
          label={t.fromLabel}
          placeholder={t.fromPlaceholder}
          onSelect={onChangeOrigin}
          skiAreaHubs={allHubs}
          onSelectArea={onSelectHub}
        />

        {/* Departure Date & Time */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#475569] mb-1">
              {t.departureLabel}
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => onChangeDepartureDate(e.target.value)}
              className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0B5CAD]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#475569] mb-1">&nbsp;</label>
            <input
              type="time"
              value={departureTime}
              onChange={(e) => onChangeDepartureTime(e.target.value)}
              className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0B5CAD]"
            />
          </div>
        </div>

        {/* Max public transit (ÖPNV) slider */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-medium text-[#334155]">{t.maxTransitLabel}</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              {filters.maxTravelMin >= 240 ? t.maxTransitAll : formatDuration(filters.maxTravelMin)}
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={240}
            step={15}
            value={filters.maxTravelMin}
            onChange={(e) => onUpdateFilters({maxTravelMin: Number(e.target.value)})}
            className="alpine-slider w-full"
            style={{
              background:
                'linear-gradient(to right, #1E40AF 0%, #0284C7 30%, #EAB308 58%, #7E22CE 82%, #64748B 100%)',
            }}
          />
        </div>

        {/* Minimum Altitude slider + quick presets */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-medium text-[#334155]">{t.minAltitudeLabel}</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              {filters.minAltitudeM <= 400 ? t.allLabel : `≥ ${filters.minAltitudeM} m`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {ALT_PRESETS.map((alt) => {
              const active = filters.minAltitudeM === alt;
              return (
                <button
                  key={alt}
                  type="button"
                  onClick={() => onUpdateFilters({minAltitudeM: alt})}
                  className={`flex-1 py-1 text-[11px] font-mono-tabular rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B5CAD] border-[#0B5CAD] text-white font-medium'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
                  }`}
                >
                  {alt === 400 ? t.allLabel : `${alt}m`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status & Access quick toggles */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md flex-1">
            {(['all', 'direct_transit', 'lift_required'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    accessTypes: mode === 'all' ? [] : [mode],
                  })
                }
                className={`flex-1 py-1 px-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  accessMode === mode
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {mode === 'all'
                  ? t.allAccess
                  : mode === 'direct_transit'
                    ? t.directShort
                    : t.liftShort}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#0B5CAD] hover:bg-[#EFF6FF] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{moreOpen ? t.showLessFilters : t.showMoreFilters}</span>
            {moreOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* One-click Open km > 0 & Hide no-snow toggles */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateFilters({openKmOnly: !filters.openKmOnly})}
            className={`flex-1 py-1 px-2 text-[11px] font-medium rounded border cursor-pointer transition-colors whitespace-nowrap ${
              filters.openKmOnly
                ? 'bg-[#1E40AF] border-[#1E40AF] text-white'
                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
            }`}
          >
            {t.openKmOnlyLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              const hasNoSnow = filters.statuses.includes('likely_closed_no_snow');
              onUpdateFilters({
                statuses: hasNoSnow
                  ? filters.statuses.filter((s) => s !== 'likely_closed_no_snow')
                  : [...filters.statuses, 'likely_closed_no_snow'],
              });
            }}
            className={`flex-1 py-1 px-2 text-[11px] font-medium rounded border cursor-pointer transition-colors whitespace-nowrap ${
              !filters.statuses.includes('likely_closed_no_snow')
                ? 'bg-[#0F172A] border-[#0F172A] text-white'
                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
            }`}
          >
            {filters.statuses.includes('likely_closed_no_snow')
              ? t.hideNoSnow
              : t.noSnowHidden}
          </button>
        </div>

        {/* Expandable Secondary Filters */}
        {moreOpen && (
          <div className="pt-2.5 border-t border-[#E2E8F0] space-y-3 text-xs">
            {/* Status filter */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.statusLabel}
              </div>
              <div className="flex flex-wrap gap-1">
                {STATUS_KEYS.map((st) => {
                  const active = filters.statuses.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          statuses: toggleInArray(filters.statuses, st),
                        })
                      }
                      className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0F172A] border-[#0F172A] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#64748B]'
                      }`}
                    >
                      {t.statuses[st]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Min Snow Depth */}
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-[#475569]">{t.minSnowLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {filters.minSnowCm === 0 ? t.allLabel : `≥ ${filters.minSnowCm} cm`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={filters.minSnowCm}
                onChange={(e) => onUpdateFilters({minSnowCm: Number(e.target.value)})}
                className="alpine-slider w-full bg-[#E2E8F0]"
              />
            </div>

            {/* Region */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.regionLabel}
              </div>
              <select
                value={filters.regions[0] ?? ''}
                onChange={(e) =>
                  onUpdateFilters({
                    regions: e.target.value ? [e.target.value as RegionKey] : [],
                  })
                }
                className="w-full px-2 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A]"
              >
                <option value="">{t.allRegions}</option>
                {REGION_KEYS.map((rk) => (
                  <option key={rk} value={rk}>
                    {t.regions[rk]}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty & Favorites */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {DIFF_KEYS.map((dk) => {
                  const active = filters.difficulties.includes(dk);
                  return (
                    <button
                      key={dk}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          difficulties: toggleInArray(filters.difficulties, dk),
                        })
                      }
                      title={t.difficulties[dk]}
                      className={`inline-flex items-center gap-1 px-1.5 py-1 text-[10px] rounded border cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#0B5CAD] text-[#0B5CAD] font-medium'
                          : 'bg-white border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{backgroundColor: DIFF_SWATCH[dk]}}
                      />
                    </button>
                  );
                })}
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.favoritesOnly}
                  onChange={(e) => onUpdateFilters({favoritesOnly: e.target.checked})}
                  className="accent-[#0B5CAD]"
                />
                <span>{t.favoritesOnly}</span>
              </label>
            </div>

            {/* Lessons & Camps static filter */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                {t.lessonsHeading}
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['private', t.lessonPrivate],
                    ['group', t.lessonGroup],
                    ['camps', t.lessonCamps],
                  ] as const
                ).map(([key, label]) => {
                  const active = filters.lessonFilters.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onUpdateFilters({
                          lessonFilters: toggleInArray(filters.lessonFilters, key),
                        })
                      }
                      className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0B5CAD] border-[#0B5CAD] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#64748B]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Active reset + transit wave progress */}
        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
          <span>
            {transitProgress.loading
              ? t.loadingTransitCount(transitProgress.done, transitProgress.total)
              : `${t.sportTerm} · ${origin.name}`}
          </span>
          <div className="flex items-center gap-2">
            {transitProgress.done < transitProgress.total && !transitProgress.loading && (
              <button
                type="button"
                onClick={onRetryTransit}
                className="text-[#0B5CAD] hover:underline cursor-pointer"
              >
                {t.retryOpnv}
              </button>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-[#0B5CAD] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.clearFilters}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ski areas (N) header + sort dropdown + area-name search */}
      <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-[#0F172A] whitespace-nowrap">
            {t.skiAreasHeading(rankedAreas.length)}
          </h2>
          <select
            value={sortKey}
            onChange={(e) => onChangeSortKey(e.target.value as SortKey)}
            aria-label={t.sortBy}
            className="text-[11px] font-medium text-[#334155] bg-transparent border border-[#CBD5E1] rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:border-[#0B5CAD]"
          >
            <option value="travelTime">{t.sortTravelTime}</option>
            <option value="snowDepth">{t.sortSnowDepth}</option>
            <option value="altitude">{t.sortAltitude}</option>
            <option value="totalKm">{t.sortTotalKm}</option>
            <option value="openKm">{t.sortOpenKm}</option>
          </select>
        </div>
        <AreaSearchInput
          t={t}
          value={filters.searchText}
          onChange={(value) => onUpdateFilters({searchText: value})}
          hubs={allHubs}
          onSelectHub={onSelectHub}
          placeholder={t.tableSearchPlaceholder}
        />
      </div>

      {/* Scrollable Ski Areas List — 5 core metrics clearly shown on every row */}
      <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto thin-scroll divide-y divide-[#F1F5F9]">
        {rankedAreas.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            {(() => {
              const q = normalizeSearch(filters.searchText.trim());
              const hiddenByFilters =
                q.length > 0 &&
                allHubs.some((h) =>
                  normalizeSearch(`${h.name} ${h.canton} ${h.transitStop}`).includes(q)
                );
              if (hiddenByFilters) {
                return (
                  <p className="text-sm text-[#475569]">
                    {t.hiddenByFiltersHint(filters.searchText.trim())}
                  </p>
                );
              }
              return (
                <p className="text-sm text-[#475569]">
                  {filters.openKmOnly ? t.openKmEmptyHint : t.noAreasMatch}
                </p>
              );
            })()}
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#1E40AF] rounded-md hover:bg-[#1E3A8A] cursor-pointer"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          rankedAreas.map(({hub, transit, snow, status, openKm}) => {
            const isSelected = hub.id === selectedHubId;
            const isFav = favorites.has(hub.id);
            const dur = transit?.bestDurationMin ?? null;
            const transfersText = formatTransfers(transit?.bestTransfers, t);
            const timeColor = getTransitColor(dur);
            const openText =
              openKm !== null
                ? `${openKm.toFixed(0)} km ${t.openKmShort}`
                : status === 'likely_closed_no_snow'
                  ? `0 km`
                  : '—';
            const snowText = snow ? `${snow.snowDepthCm} cm` : '—';

            return (
              <div
                key={hub.id}
                onClick={() => onSelectHub(hub.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHub(hub.id);
                  }
                }}
                className={`px-4 py-3 cursor-pointer transition-colors ${
                  isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                {/* Row 1: Name + Canton + Favorite star + ÖPNV duration & transfers */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {hub.name}
                      </span>
                      <span className="text-[11px] text-[#64748B] shrink-0">
                        {hub.canton}
                      </span>
                      {hub.accessType !== 'direct_transit' && (
                        <TramFront
                          className="w-3.5 h-3.5 text-[#475569] shrink-0"
                          aria-label={t.accessTypes[hub.accessType]}
                        />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div
                        className="text-[12px] font-mono-tabular font-semibold leading-tight"
                        style={{color: timeColor}}
                      >
                        {dur !== null
                          ? formatDuration(dur)
                          : transit?.status === 'loading'
                            ? '···'
                            : '—'}
                      </div>
                      {transfersText && (
                        <div className="text-[10px] text-[#64748B] leading-tight">
                          {transfersText}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(hub.id);
                      }}
                      aria-label={isFav ? t.removeFavoriteLabel : t.addFavoriteLabel}
                      className="p-0.5 text-[#CBD5E1] hover:text-[#D97706] cursor-pointer"
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={isFav ? '#D97706' : 'none'}
                        stroke={isFav ? '#D97706' : 'currentColor'}
                      />
                    </button>
                  </div>
                </div>

                {/* Row 2: Unboxed 5 core metrics (open km · total km · snow est · altitude · status) */}
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#475569] font-mono-tabular">
                  <span
                    className={
                      status === 'likely_closed_no_snow'
                        ? 'text-[#B45309] font-medium'
                        : status === 'open'
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#64748B]'
                    }
                  >
                    {openText} / {hub.catalogTotalKm} km
                  </span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                  <span>{snowText} {t.snowModelShort}</span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                  <span>{formatAltitudeBand(hub.minAltM, hub.maxAltM)}</span>
                </div>

                {/* Quiet inline note only when inferred closed or lift required */}
                {(status === 'likely_closed_no_snow' ||
                  hub.accessType === 'lift_required') && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px]">
                    {status === 'likely_closed_no_snow' && (
                      <span className="text-[#B45309] font-medium">
                        {t.statuses.likely_closed_no_snow}
                        {hub.hasSnowmaking ? ` · ${t.snowmakingShort}` : ''}
                      </span>
                    )}
                    {hub.accessType === 'lift_required' && (
                      <span className="text-[#475569]">
                        {t.accessTypes.lift_required}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

export {inferAreaStatus};

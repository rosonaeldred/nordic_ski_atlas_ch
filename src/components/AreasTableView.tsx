import {Camera, ExternalLink, RotateCcw, Star, TramFront} from 'lucide-react';
import type {
  AccessType,
  DerivedStatus,
  FilterState,
  RegionKey,
  SkiAreaHub,
  SnowEstimate,
  SortKey,
  TransitEstimate,
} from '../types';
import type {Translations} from '../i18n/translations';
import {
  formatAltitudeBand,
  formatDuration,
  formatTransfers,
  getTransitColor,
} from '../utils/format';
import {SKI_AREA_HUBS} from '../data/skiAreas';
import {OriginSearchInput} from './OriginSearchInput';
import {AreaSearchInput} from './AreaSearchInput';

interface RankedArea {
  hub: SkiAreaHub;
  transit?: TransitEstimate;
  snow?: SnowEstimate;
  status: DerivedStatus;
  openKm: number | null;
}

interface AreasTableViewProps {
  t: Translations;
  origin: {id: string | null; name: string; lat: number; lng: number};
  filters: FilterState;
  areas: RankedArea[];
  sortKey: SortKey;
  favorites: Set<string>;
  onChangeOrigin: (origin: {id: string | null; name: string; lat: number; lng: number}) => void;
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onChangeSortKey: (key: SortKey) => void;
  onOpenOnMap: (hubId: string) => void;
  onToggleFavorite: (hubId: string) => void;
}

const REGION_KEYS: RegionKey[] = [
  'jura_romandie',
  'central_bern',
  'valais',
  'graubuenden_engadin',
  'ticino',
  'eastern_ch',
];

export function AreasTableView({
  t,
  origin,
  filters,
  areas,
  sortKey,
  favorites,
  onChangeOrigin,
  onUpdateFilters,
  onResetFilters,
  onChangeSortKey,
  onOpenOnMap,
  onToggleFavorite,
}: AreasTableViewProps) {
  const thBtn = (key: SortKey, label: string, align: 'left' | 'right' = 'right') => (
    <button
      type="button"
      onClick={() => onChangeSortKey(key)}
      className={`inline-flex items-center gap-1 font-semibold cursor-pointer hover:text-[#1E40AF] whitespace-nowrap ${
        sortKey === key ? 'text-[#1E40AF]' : 'text-[#334155]'
      } ${align === 'right' ? 'justify-end' : 'justify-start'}`}
    >
      <span>{label}</span>
      {sortKey === key && <span className="text-[9px]">▼</span>}
    </button>
  );

  const hasFilters =
    filters.openKmOnly ||
    filters.maxTravelMin < 240 ||
    filters.minAltitudeM > 400 ||
    filters.minSnowCm > 0 ||
    filters.regions.length > 0 ||
    filters.accessTypes.length > 0 ||
    !filters.statuses.includes('likely_closed_no_snow') ||
    filters.searchText.trim().length > 0;

  return (
    <div className="flex-1 overflow-y-auto thin-scroll bg-[#F8FAFC]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Heading + Origin Picker + Search */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              {t.skiAreasHeading(areas.length)}
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              {t.sportTerm} · {t.sortTravelTime}: <strong>{origin.name}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3 w-full md:w-auto">
            <div className="w-full sm:w-64">
              <OriginSearchInput
                t={t}
                valueName={origin.name}
                lat={origin.lat}
                lng={origin.lng}
                label={t.fromLabel}
                placeholder={t.fromPlaceholder}
                compact
                onSelect={onChangeOrigin}
                skiAreaHubs={SKI_AREA_HUBS}
                onSelectArea={onOpenOnMap}
              />
            </div>
            <div className="w-full sm:w-56">
              <AreaSearchInput
                t={t}
                value={filters.searchText}
                onChange={(value) => onUpdateFilters({searchText: value})}
                hubs={SKI_AREA_HUBS}
                onSelectHub={onOpenOnMap}
                label={t.colArea}
                placeholder={t.tableSearchPlaceholder}
                compact
              />
            </div>
          </div>
        </div>

        {/* Filter Toolbar directly above the table */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => onUpdateFilters({openKmOnly: !filters.openKmOnly})}
            className={`px-2.5 py-1.5 rounded-md border font-medium cursor-pointer transition-colors whitespace-nowrap ${
              filters.openKmOnly
                ? 'bg-[#1E40AF] border-[#1E40AF] text-white'
                : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#64748B]'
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
            className={`px-2.5 py-1.5 rounded-md border font-medium cursor-pointer transition-colors whitespace-nowrap ${
              !filters.statuses.includes('likely_closed_no_snow')
                ? 'bg-[#0F172A] border-[#0F172A] text-white'
                : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#64748B]'
            }`}
          >
            {filters.statuses.includes('likely_closed_no_snow')
              ? t.hideNoSnow
              : t.noSnowHidden}
          </button>

          <select
            value={filters.maxTravelMin}
            onChange={(e) => onUpdateFilters({maxTravelMin: Number(e.target.value)})}
            aria-label={t.maxTransitLabel}
            className="px-2 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] font-mono-tabular cursor-pointer"
          >
            <option value={240}>{t.opnvAllOption}</option>
            <option value={60}>{t.opnvShort} ≤ 60 min</option>
            <option value={90}>{t.opnvShort} ≤ 90 min</option>
            <option value={120}>{t.opnvShort} ≤ 2h</option>
            <option value={150}>{t.opnvShort} ≤ 2h 30</option>
            <option value={180}>{t.opnvShort} ≤ 3h</option>
          </select>

          <select
            value={filters.minAltitudeM}
            onChange={(e) => onUpdateFilters({minAltitudeM: Number(e.target.value)})}
            aria-label={t.minAltitudeLabel}
            className="px-2 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] font-mono-tabular cursor-pointer"
          >
            <option value={400}>{t.altitudeAllOption}</option>
            <option value={1000}>≥ 1,000 m</option>
            <option value={1200}>≥ 1,200 m</option>
            <option value={1500}>≥ 1,500 m</option>
            <option value={1800}>≥ 1,800 m</option>
          </select>

          <select
            value={filters.minSnowCm}
            onChange={(e) => onUpdateFilters({minSnowCm: Number(e.target.value)})}
            aria-label={t.minSnowLabel}
            className="px-2 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] font-mono-tabular cursor-pointer"
          >
            <option value={0}>{t.snowAllOption}</option>
            <option value={5}>{t.snowAtLeastOption(5)}</option>
            <option value={15}>{t.snowAtLeastOption(15)}</option>
            <option value={30}>{t.snowAtLeastOption(30)}</option>
            <option value={50}>{t.snowAtLeastOption(50)}</option>
          </select>

          <select
            value={filters.accessTypes[0] ?? ''}
            onChange={(e) =>
              onUpdateFilters({
                accessTypes: e.target.value ? [e.target.value as AccessType] : [],
              })
            }
            aria-label={t.accessLabel}
            className="px-2 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] cursor-pointer"
          >
            <option value="">{t.accessAllOption}</option>
            <option value="direct_transit">{t.accessTypes.direct_transit}</option>
            <option value="lift_required">{t.accessTypes.lift_required}</option>
            <option value="optional_lift">{t.accessTypes.optional_lift}</option>
          </select>

          <select
            value={filters.regions[0] ?? ''}
            onChange={(e) =>
              onUpdateFilters({
                regions: e.target.value ? [e.target.value as RegionKey] : [],
              })
            }
            aria-label={t.regionLabel}
            className="px-2 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] cursor-pointer"
          >
            <option value="">{t.allRegions}</option>
            {REGION_KEYS.map((rk) => (
              <option key={rk} value={rk}>
                {t.regions[rk]}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.clearFilters}
            </button>
          )}
        </div>

        {/* Comparison Table */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[940px]">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs">
              <tr>
                <th className="w-10 px-3 py-3" aria-label={t.favoriteHeaderLabel} />
                <th className="text-left px-3 py-3 font-semibold text-[#334155]">
                  {t.colArea}
                </th>
                <th className="text-left px-3 py-3 font-semibold text-[#334155]">
                  {t.colRegion}
                </th>
                <th className="text-right px-3 py-3">
                  {thBtn('travelTime', t.colTransit)}
                </th>
                <th className="text-right px-3 py-3">
                  {thBtn('openKm', t.sortOpenKm)}
                </th>
                <th className="text-right px-3 py-3">
                  {thBtn('totalKm', t.sortTotalKm)}
                </th>
                <th className="text-right px-3 py-3">
                  {thBtn('snowDepth', t.snowDepthHeader)}
                </th>
                <th className="text-right px-3 py-3">
                  {thBtn('altitude', t.sortAltitude)}
                </th>
                <th className="text-left px-3 py-3 font-semibold text-[#334155]">
                  {t.colAccess}
                </th>
                <th className="text-left px-3 py-3 font-semibold text-[#334155]">
                  {t.statusLabel}
                </th>
                <th className="text-right px-4 py-3 font-semibold text-[#334155]">
                  {t.colLinks}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {areas.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-10 text-center space-y-3">
                    <p className="text-sm text-[#475569] max-w-xl mx-auto">
                      {filters.openKmOnly ? t.openKmEmptyHint : t.noAreasMatch}
                    </p>
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E40AF] rounded-md hover:bg-[#1E3A8A] cursor-pointer"
                    >
                      {t.clearFilters}
                    </button>
                  </td>
                </tr>
              ) : (
                areas.map(({hub, transit, snow, status, openKm}) => {
                  const isFav = favorites.has(hub.id);
                  const dur = transit?.bestDurationMin ?? null;
                  return (
                    <tr
                      key={hub.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(hub.id)}
                          aria-label={isFav ? t.removeFavoriteLabel : t.addFavoriteLabel}
                          className="text-[#CBD5E1] hover:text-[#D97706] cursor-pointer"
                        >
                          <Star
                            className="w-4 h-4"
                            fill={isFav ? '#D97706' : 'none'}
                            stroke={isFav ? '#D97706' : 'currentColor'}
                          />
                        </button>
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenOnMap(hub.id)}
                          className="text-left cursor-pointer group"
                        >
                          <div className="font-semibold text-[#0F172A] group-hover:text-[#1E40AF]">
                            {hub.name}
                          </div>
                          <div className="text-[11px] text-[#64748B]">
                            {hub.canton} · {hub.transitStop}
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#475569] whitespace-nowrap">
                        {t.regions[hub.region]}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div
                          className="font-mono-tabular font-semibold text-xs"
                          style={{color: getTransitColor(dur)}}
                        >
                          {dur !== null
                            ? formatDuration(dur)
                            : transit?.status === 'loading'
                              ? '···'
                              : '—'}
                        </div>
                        {transit?.bestTransfers !== null &&
                          transit?.bestTransfers !== undefined && (
                            <div className="text-[10px] text-[#64748B]">
                              {formatTransfers(transit.bestTransfers, t)}
                            </div>
                          )}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-xs text-[#0F172A] whitespace-nowrap">
                        {openKm !== null
                          ? `${openKm.toFixed(0)} km`
                          : status === 'likely_closed_no_snow'
                            ? '0 km'
                            : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-xs text-[#0F172A] whitespace-nowrap">
                        {hub.catalogTotalKm} km
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-xs text-[#0F172A] whitespace-nowrap">
                        {snow ? `${snow.snowDepthCm} cm` : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-xs text-[#334155] whitespace-nowrap">
                        {formatAltitudeBand(hub.minAltM, hub.maxAltM)}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#334155] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          {hub.accessType !== 'direct_transit' && (
                            <TramFront className="w-3.5 h-3.5 text-[#1E40AF]" />
                          )}
                          {t.accessTypes[hub.accessType]}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                        {status === 'no_report' ? (
                          <span className="text-[#94A3B8]">—</span>
                        ) : (
                          <span
                            className={
                              status === 'likely_closed_no_snow'
                                ? 'text-[#B45309] font-medium'
                                : status === 'open'
                                  ? 'text-[#1E40AF] font-medium'
                                  : 'text-[#475569]'
                            }
                          >
                            {t.statuses[status]}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3 text-xs">
                          <a
                            href={hub.webcamUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#475569] hover:text-[#0F172A]"
                            title={t.liveWebcam}
                          >
                            <Camera className="w-3.5 h-3.5" />
                            {t.webcamShort}
                          </a>
                          <a
                            href={hub.reportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#1E40AF] hover:underline"
                          >
                            {t.reportShort}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

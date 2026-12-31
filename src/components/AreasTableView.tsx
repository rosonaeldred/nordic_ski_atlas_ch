import {Camera, ExternalLink, Search, Star, TramFront} from 'lucide-react';
import type {
  DerivedStatus,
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

interface RankedArea {
  hub: SkiAreaHub;
  transit?: TransitEstimate;
  snow?: SnowEstimate;
  status: DerivedStatus;
  openKm: number | null;
}

interface AreasTableViewProps {
  t: Translations;
  originName: string;
  areas: RankedArea[];
  sortKey: SortKey;
  searchText: string;
  favorites: Set<string>;
  onSearchTextChange: (value: string) => void;
  onChangeSortKey: (key: SortKey) => void;
  onOpenOnMap: (hubId: string) => void;
  onToggleFavorite: (hubId: string) => void;
}

export function AreasTableView({
  t,
  originName,
  areas,
  sortKey,
  searchText,
  favorites,
  onSearchTextChange,
  onChangeSortKey,
  onOpenOnMap,
  onToggleFavorite,
}: AreasTableViewProps) {
  const thBtn = (key: SortKey, label: string, align: 'left' | 'right' = 'right') => (
    <button
      type="button"
      onClick={() => onChangeSortKey(key)}
      className={`inline-flex items-center gap-1 font-semibold cursor-pointer hover:text-[#0B5CAD] whitespace-nowrap ${
        sortKey === key ? 'text-[#0B5CAD]' : 'text-[#334155]'
      } ${align === 'right' ? 'justify-end' : 'justify-start'}`}
    >
      <span>{label}</span>
      {sortKey === key && <span className="text-[9px]">▼</span>}
    </button>
  );

  return (
    <div className="flex-1 overflow-y-auto thin-scroll bg-[#F8FAFC]">
      <div className="max-w-[1360px] mx-auto px-6 py-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              {t.skiAreasHeading(areas.length)}
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              {t.sportTerm} · {t.sortTravelTime}: <strong>{originName}</strong>
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => onSearchTextChange(e.target.value)}
              placeholder={t.tableSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:border-[#0B5CAD]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[920px]">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs">
              <tr>
                <th className="w-10 px-3 py-3" aria-label="Favorite" />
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
                  {thBtn('snowDepth', `${t.sortSnowDepth} (est.)`)}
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
              {areas.map(({hub, transit, snow, status, openKm}) => {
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
                        aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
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
                        <div className="font-semibold text-[#0F172A] group-hover:text-[#0B5CAD]">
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
                          <TramFront className="w-3.5 h-3.5 text-[#0B5CAD]" />
                        )}
                        {t.accessTypes[hub.accessType]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                      <span
                        className={
                          status === 'likely_closed_no_snow'
                            ? 'text-[#B45309] font-medium'
                            : status === 'open'
                              ? 'text-[#15803D] font-medium'
                              : 'text-[#64748B]'
                        }
                      >
                        {t.statuses[status]}
                      </span>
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
                          Webcam
                        </a>
                        <a
                          href={hub.reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0B5CAD] hover:underline"
                        >
                          Report
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

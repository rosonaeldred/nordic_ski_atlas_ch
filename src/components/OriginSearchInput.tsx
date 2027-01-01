import {useEffect, useMemo, useRef, useState} from 'react';
import {MapPin, Search, X} from 'lucide-react';
import type {SkiAreaHub, TransitLocation} from '../types';
import type {Translations} from '../i18n/translations';
import {searchSwissStations} from '../services/transitApi';
import {normalizeSearch} from './AreaSearchInput';

interface OriginSearchInputProps {
  t: Translations;
  valueName: string;
  lat: number;
  lng: number;
  placeholder: string;
  label?: string;
  compact?: boolean;
  onSelect: (origin: {id: string | null; name: string; lat: number; lng: number}) => void;
  skiAreaHubs?: SkiAreaHub[];
  onSelectArea?: (hubId: string) => void;
}

export function OriginSearchInput({
  t,
  valueName,
  lat,
  lng,
  placeholder,
  label,
  compact = false,
  onSelect,
  skiAreaHubs,
  onSelectArea,
}: OriginSearchInputProps) {
  const [query, setQuery] = useState(valueName);
  const [suggestions, setSuggestions] = useState<TransitLocation[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQuery(valueName);
  }, [valueName]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2 || trimmed === valueName) {
      setSuggestions([]);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const list = await searchSwissStations(trimmed, ctrl.signal);
        setSuggestions(list);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 240);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, valueName, open]);

  const matchingAreas = useMemo(() => {
    if (!skiAreaHubs || !onSelectArea) return [];
    const q = normalizeSearch(query.trim());
    if (q.length < 2 || query.trim() === valueName) return [];
    return skiAreaHubs
      .filter((h) => normalizeSearch(`${h.name} ${h.canton} ${h.transitStop}`).includes(q))
      .slice(0, 4);
  }, [query, valueName, skiAreaHubs, onSelectArea]);

  const handlePick = (st: TransitLocation) => {
    setQuery(st.name);
    setOpen(false);
    setSuggestions([]);
    onSelect({
      id: st.id,
      name: st.name,
      lat: st.coordinate?.x ?? lat,
      lng: st.coordinate?.y ?? lng,
    });
  };

  return (
    <div ref={ref} className="relative w-full">
      {label && (
        <label className="block text-[11px] font-medium text-[#475569] mb-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          aria-label={label ?? placeholder}
          className={`w-full pl-8 pr-7 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF] ${
            compact ? 'py-1.5 text-xs' : 'py-1.5 text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            aria-label={t.clearOriginLabel}
            className="absolute right-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {open &&
        (suggestions.length > 0 ||
          loading ||
          matchingAreas.length > 0 ||
          (query.trim().length >= 2 && query.trim() !== valueName)) && (
          <div className="absolute left-0 right-0 top-full mt-1 z-[700] bg-white border border-[#CBD5E1] rounded-md shadow-lg max-h-64 overflow-y-auto thin-scroll">
            {loading && suggestions.length === 0 && (
              <div className="px-3 py-2 text-xs text-[#64748B]">
                {t.searchingStationsLabel}
              </div>
            )}
            {suggestions.map((st, idx) => (
              <button
                key={`${st.id ?? st.name}-${idx}`}
                type="button"
                onClick={() => handlePick(st)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-[#F1F5F9] text-[#0F172A] flex items-center justify-between gap-2 cursor-pointer border-b last:border-b-0 border-[#F1F5F9]"
              >
                <span className="truncate font-medium">{st.name}</span>
                <span className="text-[10px] text-[#64748B] shrink-0">SBB / {t.opnvShort}</span>
              </button>
            ))}
            {!loading && suggestions.length === 0 && matchingAreas.length === 0 && (
              <div className="px-3 py-2 text-xs text-[#64748B]">
                {t.noStationFoundLabel(query.trim())}
              </div>
            )}
            {matchingAreas.length > 0 && onSelectArea && (
              <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#475569]">
                  {t.matchingAreasHeading}
                </div>
                {matchingAreas.map((hub) => (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setQuery(valueName);
                      onSelectArea(hub.id);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF6FF] text-[#0F172A] flex items-center justify-between gap-2 cursor-pointer border-t border-[#F1F5F9]"
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                      <span className="truncate font-medium">{hub.name}</span>
                    </span>
                    <span className="text-[10px] text-[#1E40AF] shrink-0">
                      {t.openAreaAction}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
    </div>
  );
}

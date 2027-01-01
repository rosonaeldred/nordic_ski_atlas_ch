import {useEffect, useMemo, useRef, useState} from 'react';
import {MapPin, Search, X} from 'lucide-react';
import type {SkiAreaHub} from '../types';
import type {Translations} from '../i18n/translations';

export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ue/g, 'u')
    .replace(/oe/g, 'o')
    .replace(/ae/g, 'a');
}

interface AreaSearchInputProps {
  t: Translations;
  value: string;
  onChange: (value: string) => void;
  hubs: SkiAreaHub[];
  onSelectHub: (hubId: string) => void;
  placeholder: string;
  label?: string;
  compact?: boolean;
}

export function AreaSearchInput({
  t,
  value,
  onChange,
  hubs,
  onSelectHub,
  placeholder,
  label,
  compact = false,
}: AreaSearchInputProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const matches = useMemo(() => {
    const q = normalizeSearch(value.trim());
    if (!q) return [];
    return hubs
      .filter((h) => normalizeSearch(`${h.name} ${h.canton} ${h.transitStop}`).includes(q))
      .slice(0, 8);
  }, [value, hubs]);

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
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          aria-label={label ?? placeholder}
          className={`w-full pl-8 pr-7 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF] ${
            compact ? 'py-1.5 text-xs' : 'py-1 text-xs'
          }`}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(false);
            }}
            aria-label={t.clearAreaSearchLabel}
            className="absolute right-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && value.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 z-[750] bg-white border border-[#CBD5E1] rounded-md shadow-lg max-h-56 overflow-y-auto thin-scroll">
          {matches.length === 0 ? (
            <div className="px-3 py-2 text-xs text-[#64748B]">
              {t.noMatchingAreaLabel}
            </div>
          ) : (
            matches.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelectHub(hub.id);
                }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF6FF] text-[#0F172A] flex items-center justify-between gap-2 cursor-pointer border-b last:border-b-0 border-[#F1F5F9]"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                  <span className="truncate font-medium">{hub.name}</span>
                </span>
                <span className="text-[10px] text-[#64748B] shrink-0">
                  {hub.canton} · {hub.maxAltM} m
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

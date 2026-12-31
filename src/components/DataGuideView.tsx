import {ExternalLink} from 'lucide-react';
import type {Translations} from '../i18n/translations';

interface DataGuideViewProps {
  t: Translations;
}

const SOURCES = [
  {
    name: 'Swisstopo WMTS & Elevation API',
    role: 'Monochrome national topographic map (so trail and transit colors stand out), slope > 30° overlay, and DEM elevation profiles.',
    status: 'Live federal open data',
    url: 'https://www.swisstopo.ch',
  },
  {
    name: 'Swiss Public Transport API (transport.opendata.ch)',
    role: 'Real-time SBB, RhB, PostAuto, and many funicular/cableway connections nationwide. Powers both station pins and the Chronotrains-style transit zones.',
    status: 'Live public schedule API',
    url: 'https://transport.opendata.ch',
  },
  {
    name: 'OpenStreetMap (Overpass API)',
    role: 'Cross-country trail polylines (piste:type=nordic), difficulty ratings, grooming style (classic/skating), and night-lit flags across German, French, and Italian Switzerland.',
    status: 'Community-mapped vector geometry',
    url: 'https://www.openstreetmap.org',
  },
  {
    name: 'Open-Meteo Weather API',
    role: 'Coordinate-based ambient snow depth (cm), 2m temperature, and 48h snowfall forecast driving the "Likely closed (no snow)" inference.',
    status: 'Weather model estimate',
    url: 'https://open-meteo.com',
  },
];

export function DataGuideView({t}: DataGuideViewProps) {
  return (
    <div className="flex-1 overflow-y-auto thin-scroll bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            {t.guideTitle}
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
            {t.guideSubtitle}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
          {SOURCES.map((src) => (
            <div
              key={src.name}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    {src.name}
                  </h2>
                  <span className="text-xs text-[#64748B]">· {src.status}</span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {src.role}
                </p>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0B5CAD] hover:underline shrink-0"
              >
                Visit
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              How “Likely closed (no snow)” works
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              When Open-Meteo reports under <strong>5 cm</strong> of ambient
              ground snow and no live official status exists, tracks display as{' '}
              <strong className="text-[#B45309]">Likely closed (no snow)</strong>.
              Because valleys with snowmaking or early-season snowfarming (e.g.,
              Davos Flüela, Engadin, Lenzerheide, Goms, Campra, Studen) can run
              artificial loops with bare surroundings, always verify via the{' '}
              <strong>Official report</strong> and <strong>Live webcam</strong>{' '}
              links before traveling.
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Why cableway & lift notes matter
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              High-altitude loops (<em>Höhenloipen</em>) like Melchsee-Frutt,
              Engstligenalp, Les Pléiades, or Verbier La Chaux depend on a
              gondola, <em>Seilbahn</em>, funicular, or cogwheel train. Those
              often have separate evening cutoffs, wind closures, and ticket
              rules (GA / Halbtax discounts vary), so lift schedule links are
              surfaced right inside each area’s panel.
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Static ski school & camp links (easy to maintain)
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              Private lessons, group courses, and weekend/week camps are stored
              in a single lightweight static catalog with direct links to each
              official ski school (plus a nationwide fallback link to{' '}
              <a
                href="https://www.swiss-ski-school.ch"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0B5CAD] hover:underline"
              >
                swiss-ski-school.ch
              </a>
              ). You can update offerings for future winter seasons in minutes
              directly on GitHub with zero scraping or hosting costs.
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Hosting & Open-Source Note (GitHub Pages Ready)
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              NordicAtlas CH runs entirely in the browser with no backend server
              or API keys required. All four external services support CORS and
              results are cached locally in your browser (20 min for ÖPNV
              timetables, 30 min for snow models, 24 h for trail geometry) so the
              app stays fast and polite to public infrastructure—and can be
              hosted free on GitHub Pages straight from the repository.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

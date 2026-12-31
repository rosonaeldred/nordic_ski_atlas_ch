# Technical Architecture — NordicAtlas CH

This document explains how **NordicAtlas CH** is built, why key technology choices were made, and how its client-side mapping, transit interpolation, caching, and deployment pipeline work together—all without a backend server.

---

## 1. Design Goals

- **Zero backend & $0/month hosting:** Every live request goes directly from the user's browser to CORS-friendly public APIs, so the app deploys as static files to **GitHub Pages**.
- **Minimal dependencies:** Only **React**, **Leaflet**, and **Lucide icons** ship in runtime UI code (no state-management, i18n, or charting frameworks).
- **Honest data representation:** Separate live federal/timetable facts, weather-model estimates, community-mapped trails, and static curated catalogs—never fabricating grooming or open/closed status.
- **Accessible & multilingual:** Colorblind-safe palettes (Okabe-Ito-inspired) and full `EN | DE | FR | IT` copy baked into typed dictionaries.

---

## 2. Tech Stack & Why

| Choice | Role | Why it was chosen |
| --- | --- | --- |
| **React 19** | Component UI & state | Clean declarative UI for synchronized map pins, filters, slide-over drawer, and table views using built-in hooks (`useState`, `useMemo`, `useCallback`, `useEffect`). |
| **TypeScript** | Static typing | Enforces strict contracts across external API responses (`types.ts`), guarantees every translation key exists in all 4 languages (`translations.ts`), and catches typos immediately when updating `skiAreas.ts` or `skiSchools.ts` each season. |
| **Vite 8** | Dev server & bundler | Fast builds and simple relative-path static output (`base: './'` in `vite.config.ts`), required for GitHub Pages subpath hosting (`https://<user>.github.io/<repo>/`). |
| **Tailwind CSS v4** | Styling | Utility-first styling with zero separate stylesheet sprawl and small production CSS output. |
| **Leaflet + HTML5 Canvas** | Interactive map & isochrones | Lightweight, battle-tested Slippy Map with direct Swisstopo WMTS tile support and easy layering of custom HTML5 Canvas overlays and SVG trail polylines. |
| **Custom SVG Chart** | Elevation profile | Avoids bundling a heavy charting library for one focused interactive chart; supports hover sync with a Leaflet marker dot along the trail geometry. |
| **GitHub Actions + Pages** | CI/CD & hosting | Rebuilds `./dist` and publishes automatically on every push to `main` via `.github/workflows/deploy.yml`. |

> **Note on `package.json` & CI:** The workspace uses `bun.lock` rather than `package-lock.json`. To keep GitHub Pages builds reliable without touching lockfiles, `.github/workflows/deploy.yml` runs `npm ci` when `package-lock.json` is present and otherwise falls back to `npm install --legacy-peer-deps` (resolving an optional `esbuild` peer constraint from `vite@8`).

---

## 3. Project Structure

```text
src/
├── App.tsx                  # Top-level state, filters, sorting, API orchestration, view switching
├── main.tsx                 # React mount & local Leaflet CSS import
├── index.css                # Tailwind v4 entry, font tokens, slider & Leaflet marker overrides
├── types.ts                 # Shared TypeScript interfaces for hubs, transit, snow, trails, filters
├── data/
│   ├── skiAreas.ts          # 38 curated Swiss hubs, 12 major rail anchors, InfoSnow IDs, webcams, lifts
│   ├── skiSchools.ts        # Easy-to-edit static ski school & camp catalog
│   └── switzerlandBorder.ts # Simplified Switzerland polygon used to clip transit-zone canvas
├── i18n/
│   └── translations.ts      # Typed EN / DE / FR / IT dictionaries (regional Nordic terminology)
├── services/
│   ├── cache.ts             # In-memory + localStorage TTL cache & user preference helpers
│   ├── transitApi.ts        # transport.opendata.ch client (stations, connections, cableway detection)
│   ├── snowApi.ts           # Batched Open-Meteo snow depth, temperature & 48h snowfall client
│   ├── trailsApi.ts         # OpenStreetMap Overpass API client with mirror fallback
│   └── elevationApi.ts      # Swisstopo DEM elevation profile client (WGS84 → LV95 conversion)
├── utils/
│   └── format.ts            # Duration/transfer formatting, colorblind-safe ramps, closure inference, LV95 math
└── components/
    ├── SwisstopoMap.tsx     # Swisstopo grey WMTS, Slope > 30°, IDW transit canvas, pins, trails, docked legend
    ├── FilterSidebar.tsx    # Wide-screen filter rail & scrollable Ski areas (N) list
    ├── AreaDetailDrawer.tsx # ÖPNV departures, lift callout, snow/InfoSnow/webcam links, schools, elevation chart
    ├── AreasTableView.tsx   # Full-width sortable comparison table with matching filter toolbar
    ├── OriginSearchInput.tsx# SBB/ÖPNV station autocomplete (+ matching ski area shortcut)
    ├── AreaSearchInput.tsx  # Accent/umlaut-insensitive ski area search with instant dropdown
    ├── ElevationChart.tsx   # Interactive SVG height profile synced to the map hover marker
    └── DataGuideView.tsx    # In-app transparency page documenting data sources & caveats
```

---

## 4. Data Flow & Client-Side Caching

Because there is no backend proxy, each service talks directly to public CORS-enabled endpoints and caches results in memory + `localStorage`:

| Service | Endpoint | Cache TTL | Implementation Detail |
| --- | --- | --- | --- |
| **Transit (ÖPNV)** | `transport.opendata.ch/v1` | **20 min** | Intentionally sends **no custom HTTP headers** so browsers don't trigger failing CORS preflight requests. Detects cableway/funicular/cogwheel categories (`FUN`, `GB`, `LB`, `PB`, etc.) inside journey legs. |
| **Snow model** | `api.open-meteo.com/v1/forecast` | **30 min** | Batches coordinates to fetch ambient snow depth (`cm`), 2m temperature, and 48h snowfall across all hubs in minimal requests. |
| **Trails** | `overpass-api.de` (+ `overpass.kumi.systems` fallback) | **24 h** | Queries `piste:type=nordic` ways inside each hub's bounding box only when an area is opened, normalizing classic/skating, difficulty, lit status, and optional OSM `opening_status`. |
| **Elevation** | `api3.geo.admin.ch/rest/services/profile.json` | **7 days** | Converts trail coordinates from **WGS84** to Swiss **LV95** (`CH1903+`) in the browser before requesting DEM samples. |
| **InfoSnow** | `infosnow.ch/portal/?lang=...&saison=1&p=<id>` | Direct link | 37 of 38 hubs map to verified InfoSnow IDs. Linked directly (not fetched) because `infosnow.ch` has no CORS headers and its XML/JSON APIs require partner keys. |

*Progressive loading:* When the page opens (or when you change your starting station / departure time), transit times resolve in throttled batches for the 12 `RAIL_ANCHORS` + 38 ski area hubs. Each resolved station immediately refines the transit-zone overlay without blocking the map UI.

---

## 5. Chronotrains-Style Transit Zones (HTML5 Canvas)

The organic travel-time contour bands clipped to Switzerland are drawn in `SwisstopoMap.tsx` using **Inverse Distance Weighting (IDW)**:

1. **Sample points:** Origin (`0 min`) + resolved major Swiss rail hubs (`RAIL_ANCHORS`) + resolved ski area hubs.
2. **Grid sampling:** Evaluates a downsampled screen grid (`step = 4 px`) with IDW exponent `power = 2.6`, classifying each cell into 5 travel bands (`≤45`, `46–90`, `91–135`, `136–180`, `180+ min`).
3. **Colorblind-safe palette:** Deep Blue (`#1E40AF`) → Sky Blue (`#0284C7`) → Warm Gold (`#EAB308`) → Rich Purple (`#7E22CE`) → Slate (`#64748B`), with darker 1 px contour borders between bands. Pixels beyond `maxTravelMin + 15` dim to 30% opacity.
4. **Border clipping & zoom fade:** Clips strictly to `SWITZERLAND_BORDER`, fades down past zoom level 9, and hides at zoom 12+ so valley trails remain readable.
5. **Smooth panning:** Rather than recomputing IDW on every drag frame, Leaflet's `move` event translates the already-drawn canvas via CSS `transform: translate3d(dx, dy, 0)` locked to a reference geographic center, fades during active zoom animations (`zoomstart`), and triggers a crisp redraw on `moveend`, `zoomend`, and `resize`.

---

## 6. Filtering, Search & Status Inference

- **Shared `FilterState`:** `Map` (sidebar + narrow-screen top strip) and `Areas` (table view) share a single `FilterState` object in `App.tsx`, so searching, sorting, and filtering stay synchronized across views.
- **Diacritic & umlaut normalization:** `normalizeSearch()` strips accents (`é` → `e`, `ü` → `u`) and maps German digraphs (`ue` → `u`, `oe` → `o`, `ae` → `a`) so plain-ASCII queries like `sunnbuel` match `Sunnbüel`.
- **Two distinct searches:**
  - `OriginSearchInput` queries `transport.opendata.ch/v1/locations` for starting stations—and appends clickable matching ski-area shortcuts if someone enters a valley/area name like `Goms`.
  - `AreaSearchInput` searches curated hubs locally by name, canton, region, or transit stop.
- **Closure inference (`inferAreaStatus`):** Uses explicit OSM `opening_status` tags when present; otherwise marks areas with `< 5 cm` Open-Meteo ambient snow as **`Likely closed (no snow)`** (always paired with snowmaking caveats, official reports, InfoSnow links, and webcam links).

---

## 7. Known Trade-Offs & Future Ideas

- **Trail polygons vs. groomed reports:** OpenStreetMap captures physical trail geometry well, but rarely carries live daily grooming status.
- **Elevation & snow model resolution:** Weather models estimate ambient valley/grid snow and can miss artificial snowfarming loops or microclimates.
- **Static seasonal catalogs:** `skiAreas.ts` and `skiSchools.ts` are intentionally maintained as plain TypeScript files—simple to review via pull requests, zero runtime fragility.

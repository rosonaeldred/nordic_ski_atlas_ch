# NordicAtlas CH

An interactive, multilingual map for discovering cross-country skiing areas across Switzerland — covering **German (*Langlauf*)**, **French (*Ski de fond*)**, **Italian (*Sci di fondo*)**, and **Romansh (*Passlung*)** regions — with live Swiss public transit (**ÖPNV**) travel times, Chronotrains-style reachability zones, downhill-style trail visualization on Swisstopo maps, elevation profiles, snow-based closure inference, webcam links, cableway access notes, and ski school links.

> **100% static & free to host.** Every map layer and data source supports direct browser requests (CORS) with no API keys or backend server required, so the repository deploys straight to **GitHub Pages** at zero cost.

---

## Design Mockups

*Concept mockups created during planning to lock down the Swiss alpine cartographic layout, transit-zone colors, and trail-inspection workflow (numbers in mockups are illustrative; the live app fetches real data).*

### National Overview — Swisstopo Map & Chronotrains-Style ÖPNV Zones
![NordicAtlas CH national overview mockup showing Swisstopo monochrome map, organic ÖPNV transit zones, unambiguous travel-time labels, transfers, altitude presets, and the five core ski-area metrics](docs/mockups/transit-zones-overview.jpg)

### Zoomed Area & Trail Detail Drawer
![NordicAtlas CH area detail mockup showing downhill-style trail colors, dashed unknown/no-snow states, cableway schedule callout, live webcam and official report buttons, lessons & camps, and Swisstopo elevation profile](docs/mockups/area-detail-drawer.jpg)

---

## Key Features & Product Decisions

### 1. All Four Swiss Language Regions (EN Default + DE / FR / IT)
- Defaults to **English**, with an instant **`EN | DE | FR | IT`** toggle using authentic regional terminology (*Cross-country*, *Langlauf*, *Ski de fond*, *Sci di fondo*).
- Covers **36 curated Swiss hubs** across Jura & Romandie (e.g., Vallée de Joux, La Vue-des-Alpes, Les Mosses, Franches-Montagnes, Les Pléiades), Valais (Goms, Crans-Montana, Val Ferret, Val d'Anniviers, Val d'Hérens, Verbier), Central & Bern (Kandersteg, Engstligenalp, Sparenmoos, Gstaad, Gantrisch, Melchsee-Frutt, Engelberg, Andermatt, Einsiedeln, Studen, Sattel-Hochstuckli), Graubünden & Engadin (St. Moritz/Maloja, Davos Klosters, Lenzerheide, Scuol, Val Müstair, Sedrun, Splügen, Flims, Val Bregaglia), Ticino (Campra, Val Bedretto), and Eastern CH (Gais/Appenzell, Toggenburg).

### 2. Unambiguous Public Transit (**ÖPNV**) Planning
- Search **any Swiss town, village, or station** via live `transport.opendata.ch` autocomplete.
- **Chronotrains-style `Zones` toggle**: Interpolates real resolved SBB, RhB, and PostAuto travel times from 12 major Swiss rail hubs + all ski areas into smooth, semi-transparent reachability contour bands clipped to the Swiss border (clearly labeled as *estimated zones*).
- **Clear labels everywhere**:
  - Transit duration markers always use **`48 min` / `1h 08` / `2h 14`** (never bare `m`, which can be confused with meters).
  - Transfers always display plainly right beside duration (**`Direct`**, **`1 transfer`**, **`2 transfers`** — never cryptic `0x` / `1x` / `2x`).
  - Sidebar heading reads **`Ski areas (N)`** with a sort dropdown.

### 3. Five Core Metrics Front-and-Center (Sortable Everywhere)
Both the sidebar list and the full-width **`Areas`** comparison table surface and sort by the five metrics skiers care about most:
1. **Open track length (`km`)** — shows `—` when no live report exists, or `0 km` when inferred closed for no snow
2. **Total track length (`km`)** — catalog reference total (separate from live OSM mapped length shown in the detail drawer)
3. **Public transit (ÖPNV) time & transfers**
4. **Snow depth (`cm`, model estimate)**
5. **Area altitude (`m` above sea level)**

### 4. Honest Data Gaps & Snow-Based Closure Inference
Switzerland has no single free national open API for live cross-country grooming reports (*Loipenberichte* / *Bulletins des pistes* / *Bollettini piste*). Rather than guessing or hiding missing information:
- **Open / Closed / No report** are strictly separated visually (solid vs. muted dotted vs. long-dashed lines).
- **`Likely closed (no snow)`**: When Open-Meteo reports `< 5 cm` ambient ground snow and no live open tag exists, areas and trails are flagged distinctly in amber dashed style.
- **Snowmaking / snowfarming caveat**: High-value early-season hubs (e.g., Davos Flüela, Engadin, Lenzerheide, Goms, Campra, Studen) carry an explicit notice that artificial loops may still be open.
- **Live Webcam & Official Report links** appear side-by-side inside every area drawer and comparison table row so you can visually verify snow cover in seconds.

### 5. Cableway / Gondola (*Seilbahn*) Access & Schedules
High-altitude *Höhenloipen* that require or offer a cable car, gondola, funicular, cogwheel train, or seasonal shuttle (such as Melchsee-Frutt, Engstligenalp, Les Pléiades, Verbier La Chaux, Sparenmoos, Kandersteg/Sunnbüel, Sattel-Hochstuckli, Engelberg/Gerschnialp, Toggenburg/Iltios) are flagged with:
- Access filter (`All` / `Direct` / `Lift`)
- Typical extra ride time and GA/Halbtax reminder
- Whether `transport.opendata.ch` already included the cableway leg
- Direct link to the operator's **Lift schedule** page

### 6. Downhill-Style Trails, Colorblind-Safe Zones & Swisstopo Elevation Profiles
- Selecting an area zooms into **Swisstopo's monochrome grey national map** (`ch.swisstopo.pixelkarte-grau`), keeping trails and reachability zones crisp and unobstructed with the legend docked cleanly below the map.
- Uses a **colorblind-safe Okabe-Ito-inspired palette** (zero red-green confusion): **Deep Blue (`≤45 min`) → Sky Blue (`46–90`) → Warm Gold (`91–135`) → Rich Purple (`136–180`) → Slate (`180+`)** for ÖPNV zones/markers, and **Blue (Easy) / Vermilion (Medium) / Black (Difficult)** for OpenStreetMap `piste:type=nordic` trails.
- Optional **Slope > 30°** overlay (`ch.swisstopo.hangneigung-ueber_30`) and clickable trails that fetch true DEM elevation profiles from Swisstopo (`api3.geo.admin.ch/rest/services/profile.json`), synced to a live marker dot on the map.

### 7. Lightweight Lessons & Camps List
- **Private lessons**, **group courses**, and **weekend/week camps** are stored in a single easy-to-edit static catalog (`src/data/skiSchools.ts`) — zero scraping server, zero ongoing costs, and a nationwide fallback link to [swiss-ski-school.ch](https://www.swiss-ski-school.ch).

---

## Free Open Data Sources

All external APIs are free, require **no API keys**, and support direct browser CORS requests. Client-side memory + `localStorage` caching and gentle concurrency throttling keep requests polite to shared infrastructure.

| Service | Purpose | Cache TTL |
| --- | --- | --- |
| **[Swisstopo WMTS](https://www.swisstopo.ch)** | National topo maps (grey/color), wildlife quiet zones, slope > 30° | CDN cached |
| **[Swisstopo REST Profile API](https://api3.geo.admin.ch)** | DEM elevation profiles & cumulative climb/descent | 7 days |
| **[transport.opendata.ch](https://transport.opendata.ch)** | Live SBB, RhB, PostAuto stations, connections & transit zones | 20 min |
| **[OpenStreetMap Overpass API](https://www.openstreetmap.org)** | Live `piste:type=nordic` trail geometries & tags (with mirror fallback) | 24 hours |
| **[Open-Meteo API](https://open-meteo.com)** | Ambient snow depth, temperature & 48h snowfall model estimate | 30 min |

---

## Local Development

```bash
npm install
npm run dev
```

Build the static production bundle:

```bash
npm run build
```

---

## Free Hosting with GitHub Pages

This project is pre-configured for **GitHub Pages** with relative asset paths (`base: './'` in `vite.config.ts`) and an automated workflow at `.github/workflows/deploy.yml`:

1. Push/sync this repository to GitHub (default branch `main`).
2. In your repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to `main` automatically builds and publishes the static site at `https://<your-username>.github.io/<repo-name>/` — **no backend or cloud billing required**.

---

## Maintaining Seasonal Data

Because everything lives in clean TypeScript data files, yearly updates take only a few minutes on GitHub:

- **Ski schools, group lessons & camps:** Edit `src/data/skiSchools.ts`.
- **Area hubs, webcam links, official reports & lift schedules:** Edit `src/data/skiAreas.ts`.
- **UI copy (EN / DE / FR / IT):** Edit `src/i18n/translations.ts`.

---

## License

Apache-2.0

import type {
  AccessType,
  DerivedStatus,
  Language,
  RegionKey,
  TrailDifficulty,
  TrailStyle,
} from '../types';

export interface GuideSourceItem {
  id: string;
  name: string;
  role: string;
  status: string;
  url: string;
}

export interface GuideCardsCopy {
  noSnowTitle: string;
  noSnowBeforeCm: string;
  noSnowAfterCmBeforeStatus: string;
  noSnowAfterStatusBeforeLinks: string;
  noSnowLinksJoiner: string;
  noSnowAfterLinks: string;
  liftTitle: string;
  liftBody: string;
  schoolsTitle: string;
  schoolsBeforeLink: string;
  schoolsAfterLink: string;
  infosnowTitle: string;
  infosnowBody: string;
  hostingTitle: string;
  hostingBody: string;
}

export interface AboutCardCopy {
  title: string;
  badge: string;
  body: string;
  privacyNote: string;
  githubButton: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Translations {
  sportTerm: string;
  navMap: string;
  navAreas: string;
  navGuide: string;
  mapFiltersTab: (count: number) => string;
  languageLabel: string;
  githubAriaLabel: string;
  githubTitle: string;
  fromLabel: string;
  fromPlaceholder: string;
  departureLabel: string;
  maxTransitLabel: string;
  maxTransitAll: string;
  maxTransitAllShort: string;
  minAltitudeLabel: string;
  minSnowLabel: string;
  filtersTitle: string;
  clearFilters: string;
  showMoreFilters: string;
  showLessFilters: string;
  statusLabel: string;
  accessLabel: string;
  difficultyLabel: string;
  styleLabel: string;
  regionLabel: string;
  allRegions: string;
  allAccess: string;
  allLabel: string;
  directShort: string;
  liftShort: string;
  hideNoSnow: string;
  noSnowHidden: string;
  noSnowShort: string;
  snowmakingShort: string;
  litOnly: string;
  favoritesOnly: string;
  favoriteHeaderLabel: string;
  addFavoriteLabel: string;
  removeFavoriteLabel: string;
  skiAreasHeading: (count: number) => string;
  sortBy: string;
  sortTravelTime: string;
  sortOpenKm: string;
  sortTotalKm: string;
  sortSnowDepth: string;
  sortAltitude: string;
  openKmShort: string;
  totalKmShort: string;
  snowModelShort: string;
  altitudeShort: string;
  directTransfer: string;
  oneTransfer: string;
  manyTransfers: (n: number) => string;
  noAreasMatch: string;
  hiddenByFiltersHint: (query: string) => string;
  zonesToggle: string;
  zonesLabel: string;
  pinsLabel: string;
  greyMap: string;
  colorMap: string;
  wildlifeLayer: string;
  slopeLayer: string;
  transitZoneLegend: string;
  estimatedZoneNote: string;
  closeDrawer: string;
  opnvConnections: string;
  nextConnectionsNote: string;
  liftCalloutTitleRequired: string;
  liftCalloutTitleOptional: string;
  liftRideApprox: (m: number) => string;
  liftIncludedInApi: string;
  liftNotIncludedNote: string;
  liftScheduleLink: string;
  snowAndConditions: string;
  modelEstimateDisclaimer: string;
  tempLabel: string;
  forecast48hLabel: string;
  freshSnow48h: (cm: number) => string;
  snowmakingNoteTitle: string;
  infosnowButtonLabel: string;
  officialReport: string;
  liveWebcam: string;
  webcamShort: string;
  reportShort: string;
  trailsHeading: (count: number) => string;
  officialTrailsHeading: (count: number, source: string) => string;
  openTrailsSummary: (open: number, total: number) => string;
  openSectorsSummary: (open: number, total: number, source: string) => string;
  feedMetaNote: (openKm: string, totalKm: string, source: string) => string;
  unnamedSegmentsGroup: (count: number, km: string) => string;
  loadingTrails: string;
  retryTrails: string;
  overpassBusyError: string;
  noOsmTrails: string;
  unnamedTrack: string;
  litShort: string;
  osmReferenceNote: (osmKm: string, catalogKm: number) => string;
  colTrail: string;
  colDiff: string;
  colDist: string;
  colElev: string;
  colStatus: string;
  elevationProfileHeading: string;
  elevationHint: string;
  elevationLoading: string;
  elevationError: string;
  elevationGain: string;
  elevationLoss: string;
  elevationSourceNote: string;
  tableSearchPlaceholder: string;
  colArea: string;
  colRegion: string;
  colTransit: string;
  colAccess: string;
  colLinks: string;
  snowDepthHeader: string;
  opnvShort: string;
  opnvAllOption: string;
  altitudeAllOption: string;
  snowAllOption: string;
  snowAtLeastOption: (cm: number) => string;
  accessAllOption: string;
  loadingTransitCount: (done: number, total: number) => string;
  transitBusyRetry: string;
  retryOpnv: string;
  retryShort: string;
  walkLeg: string;
  clearOriginLabel: string;
  searchingStationsLabel: string;
  noStationFoundLabel: (query: string) => string;
  matchingAreasHeading: string;
  openAreaAction: string;
  clearAreaSearchLabel: string;
  noMatchingAreaLabel: string;
  regions: Record<RegionKey, string>;
  statuses: Record<DerivedStatus, string>;
  accessTypes: Record<AccessType, string>;
  difficulties: Record<TrailDifficulty, string>;
  styles: Record<TrailStyle, string>;
  guideTitle: string;
  guideSubtitle: string;
  aboutCard: AboutCardCopy;
  faqTitle: string;
  faqItems: FaqItem[];
  visitLink: string;
  guideSources: GuideSourceItem[];
  guideCards: GuideCardsCopy;
  lessonsHeading: string;
  lessonsStaticNote: string;
  lessonPrivate: string;
  lessonGroup: string;
  lessonCamps: string;
  lessonCheckSite: string;
  lessonDirectoryFallback: string;
  openSchoolLink: string;
  openKmOnlyLabel: string;
  openKmEmptyHint: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    sportTerm: 'Cross-country',
    navMap: 'Map',
    navAreas: 'Area List',
    navGuide: 'About & Data',
    mapFiltersTab: (n) => `Filters & List (${n})`,
    languageLabel: 'Language',
    githubAriaLabel: 'View source repository on GitHub',
    githubTitle: 'GitHub repository (GPL-3.0)',
    fromLabel: 'From (Swiss station / town)',
    fromPlaceholder: 'Search Zürich HB, Lausanne, Lugano...',
    departureLabel: 'Departure',
    maxTransitLabel: 'Max public transit (ÖPNV)',
    maxTransitAll: '4h+ (All)',
    maxTransitAllShort: '4h+',
    minAltitudeLabel: 'Min altitude',
    minSnowLabel: 'Min snow (model est.)',
    filtersTitle: 'Filters',
    clearFilters: 'Reset filters',
    showMoreFilters: 'More filters',
    showLessFilters: 'Fewer filters',
    statusLabel: 'Status',
    accessLabel: 'Access',
    difficultyLabel: 'Difficulty',
    styleLabel: 'Style',
    regionLabel: 'Region',
    allRegions: 'All regions',
    allAccess: 'All',
    allLabel: 'All',
    directShort: 'Direct',
    liftShort: 'Lift',
    hideNoSnow: 'Hide no-snow',
    noSnowHidden: 'No-snow hidden',
    noSnowShort: 'No snow',
    snowmakingShort: 'snowmaking*',
    litOnly: 'Night / lit trails only',
    favoritesOnly: 'Favorites only',
    favoriteHeaderLabel: 'Favorite',
    addFavoriteLabel: 'Add favorite',
    removeFavoriteLabel: 'Remove favorite',
    skiAreasHeading: (n) => `Ski areas (${n})`,
    sortBy: 'Sort by',
    sortTravelTime: 'ÖPNV time',
    sortOpenKm: 'Open km',
    sortTotalKm: 'Total km',
    sortSnowDepth: 'Snow depth',
    sortAltitude: 'Altitude',
    openKmShort: 'open',
    totalKmShort: 'total',
    snowModelShort: 'snow est.',
    altitudeShort: 'alt.',
    directTransfer: 'Direct',
    oneTransfer: '1 transfer',
    manyTransfers: (n) => `${n} transfers`,
    noAreasMatch: 'No ski areas match your current filters.',
    hiddenByFiltersHint: (q) =>
      `"${q}" matches a ski area, but it is hidden by your active filters (e.g. Max ÖPNV, altitude, snow, or Open km > 0).`,
    zonesToggle: 'Transit zones',
    zonesLabel: 'Zones',
    pinsLabel: 'Pins',
    greyMap: 'Grey',
    colorMap: 'Color',
    wildlifeLayer: 'Wildlife quiet zones',
    slopeLayer: 'Slope > 30°',
    transitZoneLegend: 'ÖPNV time zone (est.)',
    estimatedZoneNote: 'Interpolated from live SBB/PostAuto times',
    closeDrawer: 'Close details',
    opnvConnections: 'Public transit (ÖPNV)',
    nextConnectionsNote: 'Live departures via transport.opendata.ch',
    liftCalloutTitleRequired: 'Cableway / lift required',
    liftCalloutTitleOptional: 'Optional lift access',
    liftRideApprox: (m) => `~${m} min extra ride`,
    liftIncludedInApi: 'A cableway/funicular leg appears in the transit route below.',
    liftNotIncludedNote: 'Add lift ride time separately and check fare validity (GA/Halbtax).',
    liftScheduleLink: 'Lift schedule',
    snowAndConditions: 'Snow & Conditions',
    modelEstimateDisclaimer: 'Open-Meteo (CC BY 4.0) weather model estimate — not an official groomed depth.',
    tempLabel: 'Temp',
    forecast48hLabel: '48h forecast',
    freshSnow48h: (cm) => `${cm} cm fresh (48h fcst)`,
    snowmakingNoteTitle: 'Snowmaking / snowfarming possible',
    infosnowButtonLabel: 'InfoSnow live snow & Loipen report',
    officialReport: 'Official report',
    liveWebcam: 'Live webcam',
    webcamShort: 'Webcam',
    reportShort: 'Report',
    trailsHeading: (n) => `Mapped trails (${n})`,
    officialTrailsHeading: (n, src) => `Official sectors (${n}) · ${src}`,
    openTrailsSummary: (open, total) => `${open}/${total} open (OSM)`,
    openSectorsSummary: (open, total, src) => `${open}/${total} open (${src})`,
    feedMetaNote: (openKm, totalKm, src) => `${openKm} / ${totalKm} km open · Live via ${src}`,
    unnamedSegmentsGroup: (n, km) => `Other mapped segments (${n} · ${km} km)`,
    loadingTrails: 'Loading OpenStreetMap nordic trails...',
    retryTrails: 'Retry trail load',
    overpassBusyError: 'OpenStreetMap Overpass temporarily busy.',
    noOsmTrails: 'No mapped nordic tracks returned for this bounding box.',
    unnamedTrack: 'Unnamed track',
    litShort: 'Lit',
    osmReferenceNote: (osmKm, catKm) => `OSM mapped: ${osmKm} km · Area catalog total: ${catKm} km`,
    colTrail: 'Trail',
    colDiff: 'Diff',
    colDist: 'Dist',
    colElev: 'Climb/Desc',
    colStatus: 'Status',
    elevationProfileHeading: 'Elevation Profile',
    elevationHint: 'Click any trail row to load its Swisstopo DEM elevation profile.',
    elevationLoading: 'Fetching Swisstopo elevation profile...',
    elevationError: 'Elevation profile unavailable for this track.',
    elevationGain: 'Climb',
    elevationLoss: 'Descent',
    elevationSourceNote: 'Elevation profile: © swisstopo (api3.geo.admin.ch)',
    tableSearchPlaceholder: 'Search area or canton...',
    colArea: 'Area',
    colRegion: 'Region',
    colTransit: 'ÖPNV time & transfers',
    colAccess: 'Access',
    colLinks: 'Links',
    snowDepthHeader: 'Snow depth (est.)',
    opnvShort: 'ÖPNV',
    opnvAllOption: 'ÖPNV: All',
    altitudeAllOption: 'Altitude: All',
    snowAllOption: 'Snow: All',
    snowAtLeastOption: (cm) => `Snow ≥ ${cm} cm`,
    accessAllOption: 'Access: All',
    loadingTransitCount: (d, t) => `Loading ÖPNV times (${d}/${t})...`,
    transitBusyRetry: 'Transit API busy — retry',
    retryOpnv: 'Retry ÖPNV',
    retryShort: 'Retry',
    walkLeg: 'Walk',
    clearOriginLabel: 'Clear origin',
    searchingStationsLabel: 'Searching stations...',
    noStationFoundLabel: (q) => `No ÖPNV station found for "${q}"`,
    matchingAreasHeading: 'Matching ski areas (click to open)',
    openAreaAction: 'Open area',
    clearAreaSearchLabel: 'Clear area search',
    noMatchingAreaLabel: 'No matching ski area',
    regions: {
      jura_romandie: 'Jura & Romandie',
      central_bern: 'Central & Bern',
      valais: 'Valais',
      graubuenden_engadin: 'Graubünden & Engadin',
      ticino: 'Ticino',
      eastern_ch: 'Eastern CH',
    },
    statuses: {
      open: 'Open',
      likely_closed_no_snow: 'Likely closed (no snow)',
      closed: 'Closed',
      no_report: 'No report',
    },
    accessTypes: {
      direct_transit: 'Direct transit',
      lift_required: 'Lift required',
      optional_lift: 'Optional lift',
    },
    difficulties: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Difficult',
      unknown: 'Unrated',
    },
    styles: {
      classic: 'Classic',
      skating: 'Skating',
      both: 'Classic & Skating',
      unknown: 'Unspecified',
    },
    guideTitle: 'Data Sources & Transparency',
    guideSubtitle:
      'Switzerland has no single free open API for live cross-country grooming reports. NordicAtlas CH combines open public services and flags every estimate or gap honestly.',
    aboutCard: {
      title: 'About NordicAtlas CH',
      badge: 'Open Source · GPL-3.0',
      body: 'An independent, browser-only trip planner for Swiss cross-country skiing powered by live public transport routes (SBB, RhB, PostAuto, cableways), Swisstopo national maps, and open snow & trail data.',
      privacyNote: 'Zero tracking, zero analytics, zero accounts — your origin and favorites stay strictly in local browser storage.',
      githubButton: 'Source on GitHub',
    },
    faqTitle: 'Frequently Asked Questions',
    faqItems: [
      {
        q: 'Why do some areas show fewer mapped trails (or unnamed segments)?',
        a: 'Trail lines on the map come from OpenStreetMap volunteers (exceptions like Gantrisch use live club GPX feeds). Routes shorter than 1.5 km are filtered out so connector stubs do not clutter the list, and full resort km come from each area’s verified catalog & InfoSnow link.',
      },
      {
        q: 'Are “Open / Closed” statuses real-time grooming reports?',
        a: 'Only where an official open club feed or OSM tag provides them (such as Gantrisch lzg.ch). Elsewhere, Open-Meteo snow depth flags bare ground (< 5 cm) as “Likely closed” — always check the linked InfoSnow report & live webcam before traveling.',
      },
      {
        q: 'How is the app polite to public Swiss APIs under high traffic?',
        a: 'Every visitor caches transit timetables (60 min, 30-min departure buckets), snow models (60 min), OSM tracks (24 h), and elevation profiles (7 days) locally. Transit queries run max 2 at a time with polite pauses, request deduplication, and an automatic 429 rate-limit circuit breaker.',
      },
      {
        q: 'Is there any backend server, telemetry, or cost?',
        a: 'No. NordicAtlas CH is 100% static HTML/JS hosted cleanly on GitHub Pages under GPL-3.0, with direct browser-to-CORS API calls and no cookies or user tracking.',
      },
    ],
    visitLink: 'Visit',
    guideSources: [
      {
        id: 'swisstopo',
        name: 'Swisstopo WMTS & Elevation API (© swisstopo)',
        role: 'Monochrome national topographic map, wildlife quiet zones, slope > 30° layer, and DEM elevation profiles (api3.geo.admin.ch).',
        status: 'Live federal open data',
        url: 'https://www.swisstopo.ch',
      },
      {
        id: 'opendata-transport',
        name: 'Swiss Public Transport API (transport.opendata.ch)',
        role: 'Real-time SBB, RhB, PostAuto, and many funicular/cableway connections nationwide. Powers both station pins and transit travel-time zones.',
        status: 'Live public schedule API',
        url: 'https://transport.opendata.ch',
      },
      {
        id: 'osm',
        name: 'OpenStreetMap contributors (ODbL) via Overpass API',
        role: 'Cross-country trail polylines (piste:type=nordic), difficulty ratings, grooming style (classic/skating), and night-lit flags across Switzerland.',
        status: 'Community vector geometry (ODbL)',
        url: 'https://www.openstreetmap.org/copyright',
      },
      {
        id: 'open-meteo',
        name: 'Open-Meteo Weather API (CC BY 4.0)',
        role: 'Coordinate-based ambient snow depth (cm), 2m temperature, and 48h snowfall forecast driving the "Likely closed (no snow)" inference.',
        status: 'Weather model estimate (CC BY 4.0)',
        url: 'https://open-meteo.com',
      },
      {
        id: 'lzg-gantrisch',
        name: 'Langlaufzentrum Gantrisch (lzg.ch · biketom64/lzg-loipen-gpx)',
        role: 'Official sector open/closed grooming status JSON and verified GPX tracks powering the live sector breakdown for Gantrisch–Gurnigel.',
        status: 'Live official club feed',
        url: 'https://www.lzg.ch',
      },
      {
        id: 'infosnow',
        name: 'InfoSnow (infosnow.ch · APG|SGA Mountain)',
        role: 'De-facto Swiss resort snow & Loipen reporting platform. 37 of 38 hubs link directly to their verified InfoSnow portal page in EN/DE/FR/IT (plus regional tourism reports and webcams).',
        status: 'Direct per-area deep links',
        url: 'https://infosnow.ch/portal/?lang=en&saison=1&p=1',
      },
    ],
    guideCards: {
      noSnowTitle: 'How “Likely closed (no snow)” works',
      noSnowBeforeCm: 'When Open-Meteo reports under ',
      noSnowAfterCmBeforeStatus:
        ' of ambient ground snow and no live official status exists, tracks display as ',
      noSnowAfterStatusBeforeLinks:
        '. Because valleys with snowmaking or early-season snowfarming (e.g., Davos Flüela, Engadin, Lenzerheide, Goms, Campra, Studen) can run artificial loops with bare surroundings, always verify via the ',
      noSnowLinksJoiner: ' and ',
      noSnowAfterLinks: ' links before traveling.',
      liftTitle: 'Why cableway & lift notes matter',
      liftBody:
        'High-altitude loops (Höhenloipen) like Melchsee-Frutt, Engstligenalp, Les Pléiades, or Verbier La Chaux depend on a gondola, Seilbahn, funicular, or cogwheel train. Those often have separate evening cutoffs, wind closures, and ticket rules (GA / Halbtax discounts vary), so lift schedule links are surfaced right inside each area’s panel.',
      schoolsTitle: 'Static ski school & camp links (easy to maintain)',
      schoolsBeforeLink:
        'Private lessons, group courses, and weekend/week camps are stored in a single lightweight static catalog with direct links to each official ski school (plus a nationwide fallback link to ',
      schoolsAfterLink:
        '). You can update offerings for future winter seasons in minutes directly on GitHub with zero scraping or hosting costs.',
      infosnowTitle:
        'Why InfoSnow reports are linked instead of live-scraped in the browser',
      infosnowBody:
        'Almost every hub in this catalog (37 of 38) has a verified InfoSnow page with live trail counts, snow reports, and timestamps. However, infosnow.ch does not send browser CORS headers for static sites hosted on GitHub Pages, and its structured XML/JSON APIs require partner credentials. Linking directly to each area’s verified page (e.g., Kandersteg id=394, Sunnbüel p=218, Goms p=401) keeps the app accurate, respectful, and $0/month. If you later want automated open-km snapshots for hubs with public embed widgets, a free scheduled GitHub Action can update a static JSON file without adding a backend server.',
      hostingTitle: 'Hosting & Open-Source Note (GitHub Pages Ready)',
      hostingBody:
        'NordicAtlas CH runs entirely in the browser with no backend server or API keys required. The open CORS services (Swisstopo, transport.opendata.ch, OpenStreetMap Overpass, and Open-Meteo) are cached locally in your browser (60 min for ÖPNV timetables & snow models, 24 h for trail geometry, 7 days for elevation profiles) with 2-wide ÖPNV wave throttling and an automatic 429 rate-limit circuit breaker so the app stays polite under traffic spikes.',
    },
    lessonsHeading: 'Lessons & Camps',
    lessonsStaticNote: 'Static seasonal snapshot — click through to verify current dates, pricing & events.',
    lessonPrivate: 'Private',
    lessonGroup: 'Group',
    lessonCamps: 'Camps / Weekends',
    lessonCheckSite: 'Check school website for current offerings',
    lessonDirectoryFallback: 'Search nationwide Swiss Ski School directory',
    openSchoolLink: 'Open school',
    openKmOnlyLabel: 'Open km > 0',
    openKmEmptyHint:
      'No areas currently report confirmed open km via OpenStreetMap — most Swiss regions publish open km only on their official trail report links. Reset filters or filter by snow depth / altitude instead.',
  },
  de: {
    sportTerm: 'Langlauf',
    navMap: 'Karte',
    navAreas: 'Gebietsliste',
    navGuide: 'Info & Daten',
    mapFiltersTab: (n) => `Filter & Liste (${n})`,
    languageLabel: 'Sprache',
    githubAriaLabel: 'Quellcode auf GitHub ansehen',
    githubTitle: 'GitHub-Repository (GPL-3.0)',
    fromLabel: 'Ab (Schweizer Bahnhof / Ort)',
    fromPlaceholder: 'Zürich HB, Bern, Chur suchen...',
    departureLabel: 'Abfahrt',
    maxTransitLabel: 'Max. ÖPNV-Reisezeit',
    maxTransitAll: '4h+ (Alle)',
    maxTransitAllShort: '4h+',
    minAltitudeLabel: 'Min. Höhe',
    minSnowLabel: 'Min. Schnee (Modell)',
    filtersTitle: 'Filter',
    clearFilters: 'Filter zurücksetzen',
    showMoreFilters: 'Mehr Filter',
    showLessFilters: 'Weniger Filter',
    statusLabel: 'Status',
    accessLabel: 'Zugang',
    difficultyLabel: 'Schwierigkeit',
    styleLabel: 'Stil',
    regionLabel: 'Region',
    allRegions: 'Alle Regionen',
    allAccess: 'Alle',
    allLabel: 'Alle',
    directShort: 'Direkt',
    liftShort: 'Bahn',
    hideNoSnow: 'Ohne Schnee ausbl.',
    noSnowHidden: 'Ohne Schnee ausgebl.',
    noSnowShort: 'Kein Schnee',
    snowmakingShort: 'Beschneiung*',
    litOnly: 'Nur beleuchtete Loipen',
    favoritesOnly: 'Nur Favoriten',
    favoriteHeaderLabel: 'Favorit',
    addFavoriteLabel: 'Zu Favoriten hinzufügen',
    removeFavoriteLabel: 'Aus Favoriten entfernen',
    skiAreasHeading: (n) => `Langlaufgebiete (${n})`,
    sortBy: 'Sortieren',
    sortTravelTime: 'ÖPNV-Zeit',
    sortOpenKm: 'Offene km',
    sortTotalKm: 'Gesamt km',
    sortSnowDepth: 'Schneehöhe',
    sortAltitude: 'Höhe',
    openKmShort: 'offen',
    totalKmShort: 'gesamt',
    snowModelShort: 'Schnee',
    altitudeShort: 'Höhe',
    directTransfer: 'Direkt',
    oneTransfer: '1 Umst.',
    manyTransfers: (n) => `${n} Umst.`,
    noAreasMatch: 'Keine Langlaufgebiete passen zu den aktuellen Filtern.',
    hiddenByFiltersHint: (q) =>
      `„${q}“ entspricht einem Langlaufgebiet, wird aber durch aktive Filter ausgeblendet (z. B. Max. ÖPNV, Höhe, Schnee oder Offene km > 0).`,
    zonesToggle: 'Reisezeitzonen',
    zonesLabel: 'Zonen',
    pinsLabel: 'Punkte',
    greyMap: 'Grau',
    colorMap: 'Farbe',
    wildlifeLayer: 'Wildruhezonen',
    slopeLayer: 'Hangneigung > 30°',
    transitZoneLegend: 'ÖPNV-Reisezeitzone (gesch.)',
    estimatedZoneNote: 'Interpoliert aus Live-SBB/PostAuto-Zeiten',
    closeDrawer: 'Schliessen',
    opnvConnections: 'ÖPNV-Verbindungen',
    nextConnectionsNote: 'Live-Abfahrten via transport.opendata.ch',
    liftCalloutTitleRequired: 'Bergbahn / Lift erforderlich',
    liftCalloutTitleOptional: 'Optionaler Liftzugang',
    liftRideApprox: (m) => `ca. ${m} min zusätzliche Fahrt`,
    liftIncludedInApi: 'Eine Bergbahn-/Standseilbahn-Etappe ist unten enthalten.',
    liftNotIncludedNote: 'Bergbahnzeit separat einrechnen & GA/Halbtax prüfen.',
    liftScheduleLink: 'Fahrplan Bahn',
    snowAndConditions: 'Schnee & Zustand',
    modelEstimateDisclaimer: 'Open-Meteo-Wettermodell (CC BY 4.0) — keine offizielle Loipen-Schneehöhe.',
    tempLabel: 'Temp.',
    forecast48hLabel: '48h-Prognose',
    freshSnow48h: (cm) => `${cm} cm Neuschnee (48h)`,
    snowmakingNoteTitle: 'Kunstschnee / Schneedepot möglich',
    infosnowButtonLabel: 'InfoSnow Live-Schnee- & Loipenbericht',
    officialReport: 'Loipenbericht',
    liveWebcam: 'Live-Webcam',
    webcamShort: 'Webcam',
    reportShort: 'Bericht',
    trailsHeading: (n) => `Loipen auf OSM (${n})`,
    officialTrailsHeading: (n, src) => `Offizielle Sektoren (${n}) · ${src}`,
    openTrailsSummary: (open, total) => `${open}/${total} offen (OSM)`,
    openSectorsSummary: (open, total, src) => `${open}/${total} offen (${src})`,
    feedMetaNote: (openKm, totalKm, src) => `${openKm} / ${totalKm} km offen · Live via ${src}`,
    unnamedSegmentsGroup: (n, km) => `Weitere erfasste Abschnitte (${n} · ${km} km)`,
    loadingTrails: 'Lade OpenStreetMap-Loipen...',
    retryTrails: 'Erneut laden',
    overpassBusyError: 'OpenStreetMap Overpass vorübergehend ausgelastet.',
    noOsmTrails: 'Keine erfassten Loipen in diesem Kartenausschnitt.',
    unnamedTrack: 'Unbenannte Loipe',
    litShort: 'Beleuchtet',
    osmReferenceNote: (osmKm, catKm) => `OSM erfasst: ${osmKm} km · Katalog gesamt: ${catKm} km`,
    colTrail: 'Loipe',
    colDiff: 'Schw.',
    colDist: 'Dist.',
    colElev: 'Auf/Ab',
    colStatus: 'Status',
    elevationProfileHeading: 'Höhenprofil',
    elevationHint: 'Klicke eine Loipe an, um das Swisstopo-Höhenprofil zu laden.',
    elevationLoading: 'Lade Swisstopo-Höhenprofil...',
    elevationError: 'Höhenprofil nicht verfügbar.',
    elevationGain: 'Aufstieg',
    elevationLoss: 'Abstieg',
    elevationSourceNote: 'Höhenprofil: © swisstopo (api3.geo.admin.ch)',
    tableSearchPlaceholder: 'Gebiet oder Kanton suchen...',
    colArea: 'Gebiet',
    colRegion: 'Region',
    colTransit: 'ÖPNV-Zeit & Umstiege',
    colAccess: 'Zugang',
    colLinks: 'Links',
    snowDepthHeader: 'Schneehöhe (gesch.)',
    opnvShort: 'ÖPNV',
    opnvAllOption: 'ÖPNV: Alle',
    altitudeAllOption: 'Höhe: Alle',
    snowAllOption: 'Schnee: Alle',
    snowAtLeastOption: (cm) => `Schnee ≥ ${cm} cm`,
    accessAllOption: 'Zugang: Alle',
    loadingTransitCount: (d, t) => `Lade ÖPNV-Zeiten (${d}/${t})...`,
    transitBusyRetry: 'ÖPNV-Dienst ausgelastet — erneut versuchen',
    retryOpnv: 'ÖPNV erneut laden',
    retryShort: 'Erneut',
    walkLeg: 'Fussweg',
    clearOriginLabel: 'Startort löschen',
    searchingStationsLabel: 'Suche Haltestellen...',
    noStationFoundLabel: (q) => `Keine ÖPNV-Haltestelle für „${q}“ gefunden`,
    matchingAreasHeading: 'Passende Langlaufgebiete (öffnen)',
    openAreaAction: 'Gebiet öffnen',
    clearAreaSearchLabel: 'Gebietssuche löschen',
    noMatchingAreaLabel: 'Kein passendes Langlaufgebiet',
    regions: {
      jura_romandie: 'Jura & Romandie',
      central_bern: 'Zentralschweiz & Bern',
      valais: 'Wallis',
      graubuenden_engadin: 'Graubünden & Engadin',
      ticino: 'Tessin',
      eastern_ch: 'Ostschweiz',
    },
    statuses: {
      open: 'Offen',
      likely_closed_no_snow: 'Wahrscheinlich zu (kein Schnee)',
      closed: 'Geschlossen',
      no_report: 'Kein Bericht',
    },
    accessTypes: {
      direct_transit: 'Direkt ÖPNV',
      lift_required: 'Bahn nötig',
      optional_lift: 'Bahn optional',
    },
    difficulties: {
      easy: 'Leicht',
      medium: 'Mittel',
      hard: 'Schwer',
      unknown: 'Keine Angabe',
    },
    styles: {
      classic: 'Klassisch',
      skating: 'Skating',
      both: 'Klassisch & Skating',
      unknown: 'Unbekannt',
    },
    guideTitle: 'Datenquellen & Transparenz',
    guideSubtitle:
      'In der Schweiz gibt es keine einheitliche freie API für Live-Loipenberichte. NordicAtlas CH kombiniert offene Dienste und weist Schätzungen sowie Datenlücken klar aus.',
    aboutCard: {
      title: 'Über NordicAtlas CH',
      badge: 'Open Source · GPL-3.0',
      body: 'Ein unabhängiger, rein im Browser laufender Tourenplaner für Langlauf in der Schweiz mit Echtzeit-ÖV-Verbindungen (SBB, RhB, PostAuto, Bergbahnen), Swisstopo-Landeskarten und offenen Schnee- & Loipendaten.',
      privacyNote: 'Kein Tracking, keine Analytics, keine Accounts — Startbahnhof und Favoriten bleiben lokal in deinem Browser.',
      githubButton: 'Quellcode auf GitHub',
    },
    faqTitle: 'Häufige Fragen (FAQ)',
    faqItems: [
      {
        q: 'Warum zeigen manche Gebiete weniger Loipen oder unbenannte Abschnitte?',
        a: 'Kartenlinien stammen von OpenStreetMap-Freiwilligen (Ausnahmen wie das Gantrisch-Zentrum nutzen offizielle Club-GPX-Daten). Abschnitte unter 1,5 km werden ausgeblendet, damit kurze Zubringer die Liste nicht überladen; Gesamtkilometer stehen im verlinkten InfoSnow-Bericht.',
      },
      {
        q: 'Sind „Offen / Geschlossen“ echte Präparierungs-Meldungen?',
        a: 'Nur dort, wo ein offizieller Club-Feed (z. B. Gantrisch lzg.ch) oder OSM-Status vorliegt. Sonst markiert Open-Meteo unter 5 cm Naturschnee „Wahrscheinlich zu“ — prüfe vor der Fahrt immer den offiziellen Loipenbericht & die Webcam.',
      },
      {
        q: 'Wie geht die App bei viel Traffic schonend mit öffentlichen APIs um?',
        a: 'Fahrpläne (60 Min., 30-Min.-Zeitfenster), Schneemodelle (60 Min.), OSM-Tracks (24 Std.) und Höhenprofile (7 Tage) werden lokal gecacht. ÖV-Abfragen laufen maximal zu zweit mit Pausen, Request-Deduplizierung und automatischem 429-Schutzschalter.',
      },
      {
        q: 'Gibt es einen Server, Cookies oder Kosten?',
        a: 'Nein. NordicAtlas CH ist komplett statisch auf GitHub Pages unter GPL-3.0 – ohne Backend, ohne Cookies und ohne Tracking.',
      },
    ],
    visitLink: 'Öffnen',
    guideSources: [
      {
        id: 'swisstopo',
        name: 'Swisstopo WMTS & Elevation API (© swisstopo)',
        role: 'Monochrome Landeskarte, Wildruhezonen, Ebene Hangneigung > 30° und DEM-Höhenprofile (api3.geo.admin.ch).',
        status: 'Offene Bundesgeodaten (live)',
        url: 'https://www.swisstopo.ch',
      },
      {
        id: 'opendata-transport',
        name: 'Swiss Public Transport API (transport.opendata.ch)',
        role: 'Echtzeitverbindungen von SBB, RhB, PostAuto und vielen Bergbahnen schweizweit. Speist Stationsmarker und Reisezeitzonen.',
        status: 'Öffentliche Fahrplan-API (live)',
        url: 'https://transport.opendata.ch',
      },
      {
        id: 'osm',
        name: 'OpenStreetMap-Mitwirkende (ODbL) via Overpass API',
        role: 'Loipenverläufe (piste:type=nordic), Schwierigkeitsgrade, Laufstile (Klassisch/Skating) und Nachtloipen in der ganzen Schweiz.',
        status: 'Community-Vektordaten (ODbL)',
        url: 'https://www.openstreetmap.org/copyright',
      },
      {
        id: 'open-meteo',
        name: 'Open-Meteo Weather API (CC BY 4.0)',
        role: 'Koordinatenbasierte Schneehöhe (cm), 2m-Temperatur und 48h-Neuschneeprognose für die Einschätzung „Wahrscheinlich zu (kein Schnee)“.',
        status: 'Wettermodell-Schätzung (CC BY 4.0)',
        url: 'https://open-meteo.com',
      },
      {
        id: 'lzg-gantrisch',
        name: 'Langlaufzentrum Gantrisch (lzg.ch · biketom64/lzg-loipen-gpx)',
        role: 'Offizieller Sektor-Live-Status (JSON) und geprüfte GPX-Tracks für die Echtzeit-Sektorenansicht von Gantrisch–Gurnigel.',
        status: 'Offizieller Live-Club-Feed',
        url: 'https://www.lzg.ch',
      },
      {
        id: 'infosnow',
        name: 'InfoSnow (infosnow.ch · APG|SGA Mountain)',
        role: 'De-facto-Plattform für Schweizer Schnee- und Loipenberichte. 37 von 38 Gebieten verlinken direkt auf ihre geprüfte InfoSnow-Seite in DE/EN/FR/IT (plus regionale Berichte und Webcams).',
        status: 'Direktlinks pro Gebiet',
        url: 'https://infosnow.ch/portal/?lang=de&saison=1&p=1',
      },
    ],
    guideCards: {
      noSnowTitle: 'Wie „Wahrscheinlich zu (kein Schnee)“ funktioniert',
      noSnowBeforeCm: 'Meldet Open-Meteo weniger als ',
      noSnowAfterCmBeforeStatus:
        ' Schneehöhe ohne offiziellen Live-Status, erscheinen Loipen als ',
      noSnowAfterStatusBeforeLinks:
        '. Da Gebiete mit Beschneiung oder Schneedepots (z. B. Davos Flüela, Engadin, Lenzerheide, Goms, Campra, Studen) auch bei aperer Umgebung Kunstschneeloipen betreiben können, prüfen Sie vor der Abreise immer ',
      noSnowLinksJoiner: ' und ',
      noSnowAfterLinks: '.',
      liftTitle: 'Warum Bergbahn- & Lifthinweise wichtig sind',
      liftBody:
        'Höhenloipen wie Melchsee-Frutt, Engstligenalp, Les Pléiades oder Verbier La Chaux sind auf eine Gondelbahn, Luftseilbahn, Standseilbahn oder Zahnradbahn angewiesen. Diese haben oft eigene Betriebsschlüsse, Windunterbrüche und Tarifregeln (GA/Halbtax variieren), weshalb die Fahrplan-Links direkt im jeweiligen Gebiets-Panel stehen.',
      schoolsTitle: 'Statische Skischul- & Camp-Links (einfach pflegbar)',
      schoolsBeforeLink:
        'Privatunterricht, Gruppenkurse und Wochenend-/Wochencamps liegen in einem schlanken statischen Katalog mit Direktlinks zu jeder offiziellen Skischule (plus schweizweitem Fallback-Link auf ',
      schoolsAfterLink:
        '). Angebote lassen sich für künftige Wintersaisons in Minuten direkt auf GitHub ohne Scraping oder Serverkosten aktualisieren.',
      infosnowTitle:
        'Warum InfoSnow verlinkt und nicht im Browser gescraped wird',
      infosnowBody:
        'Fast jedes Gebiet im Katalog (37 von 38) besitzt eine geprüfte InfoSnow-Seite mit offenen Loipenkilometern, Schneehöhen und Zeitstempeln. infosnow.ch sendet jedoch keine Browser-CORS-Header für statische GitHub-Pages-Websites, und strukturierte XML/JSON-APIs erfordern Partner-Zugangsdaten. Direkte Links zur jeweiligen Seite (z. B. Kandersteg id=394, Sunnbüel p=218, Goms p=401) halten die App präzise, fair und bei CHF 0/Monat. Später liesse sich über eine kostenlose geplante GitHub Action ein statisches JSON aktualisieren, ohne einen Backend-Server zu betreiben.',
      hostingTitle: 'Hosting & Open-Source-Hinweis (GitHub Pages bereit)',
      hostingBody:
        'NordicAtlas CH läuft vollständig im Browser – ganz ohne Backend-Server oder API-Schlüssel. Alle Live-Dienste (Swisstopo, transport.opendata.ch, OpenStreetMap Overpass und Open-Meteo) unterstützen CORS und werden lokal zwischengespeichert (60 Min. für ÖPNV & Schnee, 24 Std. für Loipen, 7 Tage für Höhenprofile), gedrosselt mit max. 2 parallelen ÖV-Anfragen und 429-Schutzschalter.',
    },
    lessonsHeading: 'Kurse & Camps',
    lessonsStaticNote: 'Statische Saisonübersicht — aktuelle Termine, Preise & Events direkt prüfen.',
    lessonPrivate: 'Privat',
    lessonGroup: 'Gruppe',
    lessonCamps: 'Camps / Weekends',
    lessonCheckSite: 'Aktuelle Angebote auf der Schul-Website prüfen',
    lessonDirectoryFallback: 'Schweizer Skischul-Verzeichnis durchsuchen',
    openSchoolLink: 'Skischule öffnen',
    openKmOnlyLabel: 'Offene km > 0',
    openKmEmptyHint:
      'Derzeit melden keine Gebiete bestätigte offene km über OpenStreetMap — die meisten Regionen zeigen dies nur im offiziellen Loipenbericht. Filter zurücksetzen oder nach Schneehöhe/Höhe filtern.',
  },
  fr: {
    sportTerm: 'Ski de fond',
    navMap: 'Carte',
    navAreas: 'Liste',
    navGuide: 'À propos & Données',
    mapFiltersTab: (n) => `Filtres & Liste (${n})`,
    languageLabel: 'Langue',
    githubAriaLabel: 'Voir le dépôt source sur GitHub',
    githubTitle: 'Dépôt GitHub (GPL-3.0)',
    fromLabel: 'Départ (gare / localité suisse)',
    fromPlaceholder: 'Rechercher Lausanne, Genève, Zürich...',
    departureLabel: 'Départ',
    maxTransitLabel: 'Trajet max (ÖPNV / TP)',
    maxTransitAll: '4h+ (Tous)',
    maxTransitAllShort: '4h+',
    minAltitudeLabel: 'Altitude min.',
    minSnowLabel: 'Neige min. (modèle)',
    filtersTitle: 'Filtres',
    clearFilters: 'Réinitialiser',
    showMoreFilters: 'Plus de filtres',
    showLessFilters: 'Moins de filtres',
    statusLabel: 'Statut',
    accessLabel: 'Accès',
    difficultyLabel: 'Difficulté',
    styleLabel: 'Style',
    regionLabel: 'Région',
    allRegions: 'Toutes',
    allAccess: 'Tous',
    allLabel: 'Tous',
    directShort: 'Direct',
    liftShort: 'Remontée',
    hideNoSnow: 'Masquer sans neige',
    noSnowHidden: 'Sans neige masqués',
    noSnowShort: 'Sans neige',
    snowmakingShort: 'enneigement*',
    litOnly: 'Pistes nocturnes éclairées',
    favoritesOnly: 'Favoris uniquement',
    favoriteHeaderLabel: 'Favori',
    addFavoriteLabel: 'Ajouter aux favoris',
    removeFavoriteLabel: 'Retirer des favoris',
    skiAreasHeading: (n) => `Domaines nordiques (${n})`,
    sortBy: 'Trier par',
    sortTravelTime: 'Temps ÖPNV / TP',
    sortOpenKm: 'km ouverts',
    sortTotalKm: 'km totaux',
    sortSnowDepth: 'Neige',
    sortAltitude: 'Altitude',
    openKmShort: 'ouverts',
    totalKmShort: 'total',
    snowModelShort: 'neige est.',
    altitudeShort: 'alt.',
    directTransfer: 'Direct',
    oneTransfer: '1 corr.',
    manyTransfers: (n) => `${n} corr.`,
    noAreasMatch: 'Aucun domaine ne correspond aux filtres actifs.',
    hiddenByFiltersHint: (q) =>
      `« ${q} » correspond à un domaine, mais il est masqué par vos filtres actifs (p. ex. trajet max, altitude, neige ou km ouverts > 0).`,
    zonesToggle: 'Zones trajet',
    zonesLabel: 'Zones',
    pinsLabel: 'Points',
    greyMap: 'Gris',
    colorMap: 'Couleur',
    wildlifeLayer: 'Zones de tranquillité',
    slopeLayer: 'Pentes > 30°',
    transitZoneLegend: 'Zone ÖPNV / TP (est.)',
    estimatedZoneNote: 'Interpolée depuis les horaires CFF/CarPostal',
    closeDrawer: 'Fermer',
    opnvConnections: 'Transports publics (ÖPNV / TP)',
    nextConnectionsNote: 'Horaires en direct via transport.opendata.ch',
    liftCalloutTitleRequired: 'Remontée mécanique requise',
    liftCalloutTitleOptional: 'Accès par remontée optionnel',
    liftRideApprox: (m) => `~${m} min de trajet en plus`,
    liftIncludedInApi: 'Une télécabine/funiculaire est incluse ci-dessous.',
    liftNotIncludedNote: 'Ajoutez le temps de remontée et vérifiez la validité AG/Demi-tarif.',
    liftScheduleLink: 'Horaires remontée',
    snowAndConditions: 'Neige & Conditions',
    modelEstimateDisclaimer: 'Estimation modèle Open-Meteo (CC BY 4.0) — pas la hauteur officielle damée.',
    tempLabel: 'Temp.',
    forecast48hLabel: 'Prévision 48h',
    freshSnow48h: (cm) => `${cm} cm fraîche (48h)`,
    snowmakingNoteTitle: 'Neige de culture / snowfarming possible',
    infosnowButtonLabel: 'InfoSnow bulletin neige & pistes en direct',
    officialReport: 'Bulletin officiel',
    liveWebcam: 'Webcam',
    webcamShort: 'Webcam',
    reportShort: 'Bulletin',
    trailsHeading: (n) => `Pistes OSM (${n})`,
    officialTrailsHeading: (n, src) => `Secteurs officiels (${n}) · ${src}`,
    openTrailsSummary: (open, total) => `${open}/${total} ouvertes (OSM)`,
    openSectorsSummary: (open, total, src) => `${open}/${total} ouverts (${src})`,
    feedMetaNote: (openKm, totalKm, src) => `${openKm} / ${totalKm} km ouverts · En direct (${src})`,
    unnamedSegmentsGroup: (n, km) => `Autres tronçons cartographiés (${n} · ${km} km)`,
    loadingTrails: 'Chargement des pistes nordiques...',
    retryTrails: 'Réessayer',
    overpassBusyError: 'OpenStreetMap Overpass temporairement surchargé.',
    noOsmTrails: 'Aucune piste nordique trouvée dans cette zone.',
    unnamedTrack: 'Piste sans nom',
    litShort: 'Éclairée',
    osmReferenceNote: (osmKm, catKm) => `OSM : ${osmKm} km · Catalogue : ${catKm} km`,
    colTrail: 'Piste',
    colDiff: 'Diff.',
    colDist: 'Dist.',
    colElev: 'D+/D-',
    colStatus: 'Statut',
    elevationProfileHeading: 'Profil altimétrique',
    elevationHint: 'Cliquez une piste pour charger son profil Swisstopo.',
    elevationLoading: 'Chargement du profil Swisstopo...',
    elevationError: 'Profil indisponible.',
    elevationGain: 'Montée',
    elevationLoss: 'Descente',
    elevationSourceNote: 'Profil altimétrique : © swisstopo (api3.geo.admin.ch)',
    tableSearchPlaceholder: 'Rechercher un domaine ou canton...',
    colArea: 'Domaine',
    colRegion: 'Région',
    colTransit: 'Temps ÖPNV / TP & corr.',
    colAccess: 'Accès',
    colLinks: 'Liens',
    snowDepthHeader: 'Neige (est.)',
    opnvShort: 'TP',
    opnvAllOption: 'TP : Tous',
    altitudeAllOption: 'Altitude : Toutes',
    snowAllOption: 'Neige : Toutes',
    snowAtLeastOption: (cm) => `Neige ≥ ${cm} cm`,
    accessAllOption: 'Accès : Tous',
    loadingTransitCount: (d, t) => `Calcul ÖPNV / TP (${d}/${t})...`,
    transitBusyRetry: 'API transport occupée — réessayer',
    retryOpnv: 'Réessayer TP',
    retryShort: 'Réessayer',
    walkLeg: 'À pied',
    clearOriginLabel: 'Effacer le départ',
    searchingStationsLabel: 'Recherche d’arrêts...',
    noStationFoundLabel: (q) => `Aucun arrêt TP trouvé pour « ${q} »`,
    matchingAreasHeading: 'Domaines correspondants (ouvrir)',
    openAreaAction: 'Ouvrir',
    clearAreaSearchLabel: 'Effacer la recherche de domaine',
    noMatchingAreaLabel: 'Aucun domaine correspondant',
    regions: {
      jura_romandie: 'Jura & Romandie',
      central_bern: 'Suisse centrale & Berne',
      valais: 'Valais',
      graubuenden_engadin: 'Grisons & Engadine',
      ticino: 'Tessin',
      eastern_ch: 'Suisse orientale',
    },
    statuses: {
      open: 'Ouvert',
      likely_closed_no_snow: 'Probablement fermé (sans neige)',
      closed: 'Fermé',
      no_report: 'Aucun bulletin',
    },
    accessTypes: {
      direct_transit: 'Direct TP',
      lift_required: 'Remontée requise',
      optional_lift: 'Optionnel',
    },
    difficulties: {
      easy: 'Facile',
      medium: 'Moyen',
      hard: 'Difficile',
      unknown: 'Non coté',
    },
    styles: {
      classic: 'Classique',
      skating: 'Skating',
      both: 'Classique & Skating',
      unknown: 'Non précisé',
    },
    guideTitle: 'Sources de données & Transparence',
    guideSubtitle:
      "La Suisse n'a pas d'API publique unique pour les bulletins de pistes. NordicAtlas CH combine des services ouverts et signale clairement chaque estimation.",
    aboutCard: {
      title: 'À propos de NordicAtlas CH',
      badge: 'Open Source · GPL-3.0',
      body: 'Un planificateur indépendant et sans serveur pour le ski de fond en Suisse : horaires de transports publics en direct (CFF, RhB, CarPostal, remontées), cartes nationales Swisstopo et données neige & pistes ouvertes.',
      privacyNote: 'Aucun suivi, aucune analytique, aucun compte : votre gare de départ et vos favoris restent localement dans votre navigateur.',
      githubButton: 'Code sur GitHub',
    },
    faqTitle: 'Questions fréquentes (FAQ)',
    faqItems: [
      {
        q: 'Pourquoi certains domaines affichent-ils peu de pistes ou des tronçons sans nom ?',
        a: 'Les tracés proviennent des contributeurs OpenStreetMap (hors flux officiel comme Gantrisch). Les tronçons de moins de 1,5 km sont filtrés pour garder la liste lisible ; le kilométrage officiel figure sur les liens InfoSnow.',
      },
      {
        q: 'Les statuts « Ouvert / Fermé » viennent-ils des dameuses en temps réel ?',
        a: 'Uniquement lorsqu’un flux officiel du centre (ex. Gantrisch lzg.ch) ou un tag OSM est disponible. Sinon, Open-Meteo signale < 5 cm de neige comme « Probablement fermé » — vérifiez toujours InfoSnow et la webcam.',
      },
      {
        q: 'Comment l’app ménage-t-elle les API suisses en cas de pic de visites ?',
        a: 'Les horaires TP (60 min, créneaux de 30 min), modèles neige (60 min), tracés OSM (24 h) et profils MNT (7 jours) sont mis en cache localement, avec file d’attente à 2 requêtes max, déduplication et coupe-circuit automatique HTTP 429.',
      },
      {
        q: 'Y a-t-il un serveur, des cookies ou un coût ?',
        a: 'Non. NordicAtlas CH est 100 % statique sur GitHub Pages sous licence GPL-3.0, sans backend ni traceur.',
      },
    ],
    visitLink: 'Ouvrir',
    guideSources: [
      {
        id: 'swisstopo',
        name: 'Swisstopo WMTS & Elevation API (© swisstopo)',
        role: 'Carte topographique nationale monochrome, zones de tranquillité, calque pentes > 30° et profils altimétriques MNT (api3.geo.admin.ch).',
        status: 'Données fédérales ouvertes en direct',
        url: 'https://www.swisstopo.ch',
      },
      {
        id: 'opendata-transport',
        name: 'Swiss Public Transport API (transport.opendata.ch)',
        role: 'Correspondances en temps réel CFF, RhB, CarPostal et de nombreux funiculaires/télécabines dans toute la Suisse. Alimente les marqueurs et les zones de trajet.',
        status: 'API horaire publique en direct',
        url: 'https://transport.opendata.ch',
      },
      {
        id: 'osm',
        name: 'Contributeurs OpenStreetMap (ODbL) via Overpass API',
        role: 'Tracés de ski de fond (piste:type=nordic), niveaux de difficulté, styles (classique/skating) et pistes éclairées dans toute la Suisse.',
        status: 'Géométrie vectorielle communautaire (ODbL)',
        url: 'https://www.openstreetmap.org/copyright',
      },
      {
        id: 'open-meteo',
        name: 'Open-Meteo Weather API (CC BY 4.0)',
        role: 'Hauteur de neige au sol (cm) par coordonnées, température à 2 m et chutes de neige prévues sur 48h pour estimer « Probablement fermé (sans neige) ».',
        status: 'Estimation météo (CC BY 4.0)',
        url: 'https://open-meteo.com',
      },
      {
        id: 'lzg-gantrisch',
        name: 'Langlaufzentrum Gantrisch (lzg.ch · biketom64/lzg-loipen-gpx)',
        role: 'Statut officiel d’ouverture par secteur (JSON) et traces GPX vérifiées pour l’état en direct de Gantrisch–Gurnigel.',
        status: 'Flux officiel du centre',
        url: 'https://www.lzg.ch',
      },
      {
        id: 'infosnow',
        name: 'InfoSnow (infosnow.ch · APG|SGA Mountain)',
        role: 'Plateforme de référence des bulletins neige et ski de fond en Suisse. 37 domaines sur 38 pointent directement vers leur page InfoSnow vérifiée en FR/DE/EN/IT (avec bulletins et webcams).',
        status: 'Liens directs par domaine',
        url: 'https://infosnow.ch/portal/?lang=fr&saison=1&p=1',
      },
    ],
    guideCards: {
      noSnowTitle: 'Comment fonctionne « Probablement fermé (sans neige) »',
      noSnowBeforeCm: 'Lorsque Open-Meteo indique moins de ',
      noSnowAfterCmBeforeStatus:
        ' de neige au sol sans statut officiel en direct, les pistes s’affichent comme ',
      noSnowAfterStatusBeforeLinks:
        '. Comme les vallées équipées d’enneigement technique ou de snowfarming (p. ex. Davos Flüela, Engadine, Lenzerheide, Goms, Campra, Studen) peuvent ouvrir des boucles artificielles malgré des abords secs, vérifiez toujours ',
      noSnowLinksJoiner: ' et ',
      noSnowAfterLinks: ' avant de partir.',
      liftTitle: 'Pourquoi les notes sur les remontées comptent',
      liftBody:
        'Les pistes d’altitude (Höhenloipen) comme Melchsee-Frutt, Engstligenalp, Les Pléiades ou Verbier La Chaux dépendent d’une télécabine, d’un téléphérique, d’un funiculaire ou d’un train à crémaillère. Leurs horaires du soir, fermetures au vent et conditions tarifaires (AG / Demi-tarif) varient : les liens horaires figurent directement dans la fiche de chaque domaine.',
      schoolsTitle: 'Liens statiques vers les écoles de ski et camps',
      schoolsBeforeLink:
        'Les cours privés, collectifs et camps de week-end ou de semaine sont stockés dans un catalogue statique léger avec liens directs vers chaque école officielle (ainsi qu’un lien national vers ',
      schoolsAfterLink:
        '). L’offre peut être mise à jour en quelques minutes sur GitHub pour les prochaines saisons sans scraping ni coûts serveur.',
      infosnowTitle:
        'Pourquoi les bulletins InfoSnow sont liés plutôt que collectés dans le navigateur',
      infosnowBody:
        'Presque chaque domaine du catalogue (37 sur 38) dispose d’une page InfoSnow vérifiée avec km ouverts, hauteur de neige et horodatage. Cependant, infosnow.ch n’envoie pas d’en-têtes CORS pour les sites statiques hébergés sur GitHub Pages et ses API XML/JSON nécessitent un accès partenaire. Lier directement chaque page vérifiée (p. ex. Kandersteg id=394, Sunnbüel p=218, Goms p=401) garde l’application fiable, respectueuse et à 0 CHF/mois. Plus tard, une GitHub Action planifiée gratuite pourra mettre à jour un JSON statique sans serveur.',
      hostingTitle: 'Hébergement & Open Source (prêt pour GitHub Pages)',
      hostingBody:
        'NordicAtlas CH s’exécute entièrement dans le navigateur sans serveur ni clé API. Les services CORS ouverts (Swisstopo, transport.opendata.ch, OpenStreetMap Overpass et Open-Meteo) sont mis en cache localement (60 min pour les TP et modèles neige, 24 h pour OSM, 7 jours pour le relief), avec file d’attente à 2 requêtes max et coupe-circuit automatique 429.',
    },
    lessonsHeading: 'Cours & Camps',
    lessonsStaticNote: 'Liste statique de saison — vérifiez les dates, tarifs et événements sur le site.',
    lessonPrivate: 'Privé',
    lessonGroup: 'Groupe',
    lessonCamps: 'Camps / Week-ends',
    lessonCheckSite: 'Consulter le site de l’école pour les offres',
    lessonDirectoryFallback: 'Rechercher dans l’annuaire École Suisse de Ski',
    openSchoolLink: 'Ouvrir l’école',
    openKmOnlyLabel: 'km ouverts > 0',
    openKmEmptyHint:
      'Aucun domaine ne publie de km ouverts confirmés via OpenStreetMap — consultez le bulletin officiel de chaque région ou filtrez par neige/altitude.',
  },
  it: {
    sportTerm: 'Sci di fondo',
    navMap: 'Mappa',
    navAreas: 'Lista aree',
    navGuide: 'Info & Dati',
    mapFiltersTab: (n) => `Filtri & Lista (${n})`,
    languageLabel: 'Lingua',
    githubAriaLabel: 'Vedi repository sorgente su GitHub',
    githubTitle: 'Repository GitHub (GPL-3.0)',
    fromLabel: 'Da (stazione / località svizzera)',
    fromPlaceholder: 'Cerca Lugano, Bellinzona, Zürich...',
    departureLabel: 'Partenza',
    maxTransitLabel: 'Tempo max (ÖPNV / TP)',
    maxTransitAll: '4h+ (Tutti)',
    maxTransitAllShort: '4h+',
    minAltitudeLabel: 'Altitudine min.',
    minSnowLabel: 'Neve min. (modello)',
    filtersTitle: 'Filtri',
    clearFilters: 'Reimposta',
    showMoreFilters: 'Altri filtri',
    showLessFilters: 'Meno filtri',
    statusLabel: 'Stato',
    accessLabel: 'Accesso',
    difficultyLabel: 'Difficoltà',
    styleLabel: 'Stile',
    regionLabel: 'Regione',
    allRegions: 'Tutte',
    allAccess: 'Tutti',
    allLabel: 'Tutti',
    directShort: 'Diretto',
    liftShort: 'Impianto',
    hideNoSnow: 'Nascondi senza neve',
    noSnowHidden: 'Senza neve nascosti',
    noSnowShort: 'Senza neve',
    snowmakingShort: 'innevamento*',
    litOnly: 'Solo piste illuminate',
    favoritesOnly: 'Solo preferiti',
    favoriteHeaderLabel: 'Preferito',
    addFavoriteLabel: 'Aggiungi ai preferiti',
    removeFavoriteLabel: 'Rimuovi dai preferiti',
    skiAreasHeading: (n) => `Centri sci di fondo (${n})`,
    sortBy: 'Ordina per',
    sortTravelTime: 'Tempo ÖPNV / TP',
    sortOpenKm: 'km aperti',
    sortTotalKm: 'km totali',
    sortSnowDepth: 'Neve',
    sortAltitude: 'Altitudine',
    openKmShort: 'aperti',
    totalKmShort: 'totali',
    snowModelShort: 'neve st.',
    altitudeShort: 'alt.',
    directTransfer: 'Diretto',
    oneTransfer: '1 cambio',
    manyTransfers: (n) => `${n} cambi`,
    noAreasMatch: 'Nessun centro corrisponde ai filtri attuali.',
    hiddenByFiltersHint: (q) =>
      `“${q}” corrisponde a un centro, ma è nascosto dai filtri attivi (es. tempo max TP, altitudine, neve o km aperti > 0).`,
    zonesToggle: 'Zone viaggio',
    zonesLabel: 'Zone',
    pinsLabel: 'Punti',
    greyMap: 'Grigio',
    colorMap: 'Colore',
    wildlifeLayer: 'Zone di tranquillità',
    slopeLayer: 'Pendenze > 30°',
    transitZoneLegend: 'Zona ÖPNV / TP (stima)',
    estimatedZoneNote: 'Interpolata da orari FFS/AutoPostale',
    closeDrawer: 'Chiudi',
    opnvConnections: 'Trasporti pubblici (ÖPNV / TP)',
    nextConnectionsNote: 'Partenze live via transport.opendata.ch',
    liftCalloutTitleRequired: 'Impianto di risalita richiesto',
    liftCalloutTitleOptional: 'Impianto opzionale',
    liftRideApprox: (m) => `~${m} min di risalita`,
    liftIncludedInApi: 'Una funivia/funicolare appare nel percorso sotto.',
    liftNotIncludedNote: 'Aggiungi il tempo dell’impianto e verifica AG/Metà-prezzo.',
    liftScheduleLink: 'Orari impianto',
    snowAndConditions: 'Neve e Condizioni',
    modelEstimateDisclaimer: 'Stima modello Open-Meteo (CC BY 4.0) — non è la neve battuta ufficiale.',
    tempLabel: 'Temp.',
    forecast48hLabel: 'Previsione 48h',
    freshSnow48h: (cm) => `${cm} cm fresca (48h)`,
    snowmakingNoteTitle: 'Neve artificiale possibile',
    infosnowButtonLabel: 'InfoSnow bollettino neve e piste live',
    officialReport: 'Bollettino ufficiale',
    liveWebcam: 'Webcam',
    webcamShort: 'Webcam',
    reportShort: 'Bollettino',
    trailsHeading: (n) => `Piste OSM (${n})`,
    officialTrailsHeading: (n, src) => `Settori ufficiali (${n}) · ${src}`,
    openTrailsSummary: (open, total) => `${open}/${total} aperte (OSM)`,
    openSectorsSummary: (open, total, src) => `${open}/${total} aperti (${src})`,
    feedMetaNote: (openKm, totalKm, src) => `${openKm} / ${totalKm} km aperti · Live (${src})`,
    unnamedSegmentsGroup: (n, km) => `Altri tratti mappati (${n} · ${km} km)`,
    loadingTrails: 'Caricamento piste nordiche...',
    retryTrails: 'Riprova',
    overpassBusyError: 'OpenStreetMap Overpass temporaneamente occupato.',
    noOsmTrails: 'Nessuna pista mappata in quest’area.',
    unnamedTrack: 'Pista senza nome',
    litShort: 'Illuminata',
    osmReferenceNote: (osmKm, catKm) => `OSM: ${osmKm} km · Catalogo: ${catKm} km`,
    colTrail: 'Pista',
    colDiff: 'Diff.',
    colDist: 'Dist.',
    colElev: 'D+/D-',
    colStatus: 'Stato',
    elevationProfileHeading: 'Profilo altimetrico',
    elevationHint: 'Seleziona una pista per caricare il profilo Swisstopo.',
    elevationLoading: 'Caricamento profilo Swisstopo...',
    elevationError: 'Profilo non disponibile.',
    elevationGain: 'Salita',
    elevationLoss: 'Discesa',
    elevationSourceNote: 'Profilo altimetrico: © swisstopo (api3.geo.admin.ch)',
    tableSearchPlaceholder: 'Cerca centro o cantone...',
    colArea: 'Centro',
    colRegion: 'Regione',
    colTransit: 'Tempo ÖPNV / TP & cambi',
    colAccess: 'Accesso',
    colLinks: 'Link',
    snowDepthHeader: 'Neve (stima)',
    opnvShort: 'TP',
    opnvAllOption: 'TP: Tutti',
    altitudeAllOption: 'Altitudine: Tutte',
    snowAllOption: 'Neve: Tutte',
    snowAtLeastOption: (cm) => `Neve ≥ ${cm} cm`,
    accessAllOption: 'Accesso: Tutti',
    loadingTransitCount: (d, t) => `Calcolo ÖPNV / TP (${d}/${t})...`,
    transitBusyRetry: 'Servizio trasporti occupato — riprova',
    retryOpnv: 'Riprova TP',
    retryShort: 'Riprova',
    walkLeg: 'A piedi',
    clearOriginLabel: 'Cancella partenza',
    searchingStationsLabel: 'Ricerca fermate...',
    noStationFoundLabel: (q) => `Nessuna fermata TP trovata per “${q}”`,
    matchingAreasHeading: 'Centri corrispondenti (apri)',
    openAreaAction: 'Apri centro',
    clearAreaSearchLabel: 'Cancella ricerca centro',
    noMatchingAreaLabel: 'Nessun centro corrispondente',
    regions: {
      jura_romandie: 'Giura & Romandia',
      central_bern: 'Svizzera centrale & Berna',
      valais: 'Vallese',
      graubuenden_engadin: 'Grigioni & Engadina',
      ticino: 'Ticino',
      eastern_ch: 'Svizzera orientale',
    },
    statuses: {
      open: 'Aperto',
      likely_closed_no_snow: 'Probabilmente chiuso (senza neve)',
      closed: 'Chiuso',
      no_report: 'Nessun bollettino',
    },
    accessTypes: {
      direct_transit: 'Diretto TP',
      lift_required: 'Impianto richiesto',
      optional_lift: 'Opzionale',
    },
    difficulties: {
      easy: 'Facile',
      medium: 'Medio',
      hard: 'Difficile',
      unknown: 'Non classif.',
    },
    styles: {
      classic: 'Classico',
      skating: 'Skating',
      both: 'Classico & Skating',
      unknown: 'Non spec.',
    },
    guideTitle: 'Fonti dati e Trasparenza',
    guideSubtitle:
      'La Svizzera non offre un’unica API pubblica per i bollettini piste. NordicAtlas CH unisce servizi aperti segnalando con chiarezza stime e lacune.',
    aboutCard: {
      title: 'Informazioni su NordicAtlas CH',
      badge: 'Open Source · GPL-3.0',
      body: 'Un pianificatore indipendente interamente lato browser per lo sci di fondo in Svizzera con collegamenti pubblici in tempo reale (FFS, RhB, AutoPostale, impianti), carte nazionali Swisstopo e dati aperti su neve e tracciati.',
      privacyNote: 'Nessun tracciamento, nessuna analitica, nessun account: stazione di partenza e preferiti restano localmente nel browser.',
      githubButton: 'Codice su GitHub',
    },
    faqTitle: 'Domande frequenti (FAQ)',
    faqItems: [
      {
        q: 'Perché alcune aree mostrano meno piste o tratti senza nome?',
        a: 'I tracciati provengono dai volontari OpenStreetMap (eccetto feed ufficiali come Gantrisch). I segmenti sotto 1,5 km vengono filtrati per mantenere pulita la lista; i km totali ufficiali sono nei link InfoSnow.',
      },
      {
        q: 'Gli stati “Aperto / Chiuso” sono bollettini di battitura in tempo reale?',
        a: 'Solo dove esiste un feed ufficiale locale (es. Gantrisch lzg.ch) o un tag OSM. Altrove Open-Meteo segnala < 5 cm di neve come “Probabilmente chiuso” — controlla sempre InfoSnow e webcam prima di partire.',
      },
      {
        q: 'Come resta rispettosa delle API pubbliche svizzere sotto alto traffico?',
        a: 'Orari TP (60 min, finestre da 30 min), modelli neve (60 min), piste OSM (24 h) e profili DEM (7 giorni) restano in cache locale, con coda da max 2 richieste, deduplicazione e blocco automatico su HTTP 429.',
      },
      {
        q: 'Ci sono server backend, cookie o costi?',
        a: 'No. NordicAtlas CH è 100% statico su GitHub Pages sotto licenza GPL-3.0, senza server né tracciamento.',
      },
    ],
    visitLink: 'Apri',
    guideSources: [
      {
        id: 'swisstopo',
        name: 'Swisstopo WMTS & Elevation API (© swisstopo)',
        role: 'Carta topografica nazionale monocromatica, zone di tranquillità, livello pendenze > 30° e profili altimetrici DEM (api3.geo.admin.ch).',
        status: 'Dati federali aperti dal vivo',
        url: 'https://www.swisstopo.ch',
      },
      {
        id: 'opendata-transport',
        name: 'Swiss Public Transport API (transport.opendata.ch)',
        role: 'Collegamenti in tempo reale FFS, RhB, AutoPostale e numerose funivie/funicolari in tutta la Svizzera. Alimenta sia i segnaposto che le zone di percorrenza.',
        status: 'API orari pubblica dal vivo',
        url: 'https://transport.opendata.ch',
      },
      {
        id: 'osm',
        name: 'Contributori OpenStreetMap (ODbL) via Overpass API',
        role: 'Tracciati di sci di fondo (piste:type=nordic), difficoltà, tecnica (classico/skating) e piste illuminate in tutta la Svizzera.',
        status: 'Geometria vettoriale della community (ODbL)',
        url: 'https://www.openstreetmap.org/copyright',
      },
      {
        id: 'open-meteo',
        name: 'Open-Meteo Weather API (CC BY 4.0)',
        role: 'Altezza neve al suolo (cm) per coordinate, temperatura a 2 m e previsione nevicate 48h alla base della stima “Probabilmente chiuso (senza neve)”.',
        status: 'Stima da modello meteo (CC BY 4.0)',
        url: 'https://open-meteo.com',
      },
      {
        id: 'lzg-gantrisch',
        name: 'Langlaufzentrum Gantrisch (lzg.ch · biketom64/lzg-loipen-gpx)',
        role: 'Stato ufficiale dei settori (JSON) e tracce GPX verificate per la vista in tempo reale di Gantrisch–Gurnigel.',
        status: 'Feed ufficiale del centro',
        url: 'https://www.lzg.ch',
      },
      {
        id: 'infosnow',
        name: 'InfoSnow (infosnow.ch · APG|SGA Mountain)',
        role: 'Piattaforma di riferimento in Svizzera per bollettini neve e piste da fondo. 37 centri su 38 collegano direttamente alla propria pagina InfoSnow verificata in IT/DE/FR/EN (oltre a bollettini regionali e webcam).',
        status: 'Link diretti per ogni centro',
        url: 'https://infosnow.ch/portal/?lang=it&saison=1&p=1',
      },
    ],
    guideCards: {
      noSnowTitle: 'Come funziona “Probabilmente chiuso (senza neve)”',
      noSnowBeforeCm: 'Quando Open-Meteo segnala meno di ',
      noSnowAfterCmBeforeStatus:
        ' di neve al suolo senza bollettino ufficiale live, le piste appaiono come ',
      noSnowAfterStatusBeforeLinks:
        '. Poiché le valli con innevamento artificiale o snowfarming (es. Davos Flüela, Engadina, Lenzerheide, Goms, Campra, Studen) possono preparare anelli anche con dintorni senza neve, controlla sempre ',
      noSnowLinksJoiner: ' e ',
      noSnowAfterLinks: ' prima di partire.',
      liftTitle: 'Perché contano gli avvisi su funivie e impianti',
      liftBody:
        'Le piste d’alta quota (Höhenloipen) come Melchsee-Frutt, Engstligenalp, Les Pléiades o Verbier La Chaux dipendono da cabinovia, funivia, funicolare o treno a cremagliera. Spesso hanno orari serali anticipati, chiusure per vento e regole tariffarie proprie (AG / Metà-prezzo variano), quindi i link agli orari sono mostrati nella scheda di ciascun centro.',
      schoolsTitle: 'Link statici a scuole di sci e camp (facili da aggiornare)',
      schoolsBeforeLink:
        'Lezioni private, corsi di gruppo e camp di fine settimana o settimanali sono raccolti in un catalogo statico leggero con link diretti a ciascuna scuola ufficiale (oltre al collegamento nazionale su ',
      schoolsAfterLink:
        '). L’elenco può essere aggiornato in pochi minuti su GitHub per le prossime stagioni senza scraping né costi server.',
      infosnowTitle:
        'Perché i bollettini InfoSnow sono collegati invece che estratti nel browser',
      infosnowBody:
        'Quasi ogni centro del catalogo (37 su 38) dispone di una pagina InfoSnow verificata con numero di piste aperte, altezze neve e timestamp. Tuttavia infosnow.ch non invia intestazioni CORS per siti statici su GitHub Pages e le API XML/JSON richiedono credenziali partner. Collegare direttamente ciascuna pagina verificata (es. Kandersteg id=394, Sunnbüel p=218, Goms p=401) mantiene l’app accurata, corretta e a 0 CHF/mese. In futuro una GitHub Action pianificata gratuita può aggiornare un JSON statico senza server backend.',
      hostingTitle: 'Hosting e Open Source (pronto per GitHub Pages)',
      hostingBody:
        'NordicAtlas CH gira interamente nel browser senza server backend né chiavi API. I servizi CORS aperti (Swisstopo, transport.opendata.ch, OpenStreetMap Overpass e Open-Meteo) restano in cache locale nel browser (60 min per TP e neve, 24 h per tracciati OSM, 7 giorni per altimetria), con coda da max 2 richieste e blocco automatico su errore 429.',
    },
    lessonsHeading: 'Lezioni & Camp',
    lessonsStaticNote: 'Elenco statico stagionale — verifica date, prezzi ed eventi sul sito.',
    lessonPrivate: 'Private',
    lessonGroup: 'Gruppo',
    lessonCamps: 'Camp / Weekend',
    lessonCheckSite: 'Verifica le offerte sul sito della scuola',
    lessonDirectoryFallback: 'Cerca nella directory Scuola Svizzera di Sci',
    openSchoolLink: 'Apri scuola',
    openKmOnlyLabel: 'km aperti > 0',
    openKmEmptyHint:
      'Nessun centro riporta km aperti confermati via OpenStreetMap — verifica il bollettino ufficiale di ciascuna regione o filtra per neve/altitudine.',
  },
};

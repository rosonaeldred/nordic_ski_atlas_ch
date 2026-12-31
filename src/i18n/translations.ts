import type {
  AccessType,
  DerivedStatus,
  Language,
  RegionKey,
  TrailDifficulty,
  TrailStyle,
} from '../types';

export interface Translations {
  sportTerm: string;
  navMap: string;
  navAreas: string;
  navGuide: string;
  fromLabel: string;
  fromPlaceholder: string;
  departureLabel: string;
  maxTransitLabel: string;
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
  litOnly: string;
  favoritesOnly: string;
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
  freshSnow48h: (cm: number) => string;
  snowmakingNoteTitle: string;
  officialReport: string;
  liveWebcam: string;
  trailsHeading: (count: number) => string;
  loadingTrails: string;
  retryTrails: string;
  noOsmTrails: string;
  unnamedTrack: string;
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
  tableSearchPlaceholder: string;
  colArea: string;
  colRegion: string;
  colTransit: string;
  colAccess: string;
  colLinks: string;
  loadingTransitCount: (done: number, total: number) => string;
  transitBusyRetry: string;
  regions: Record<RegionKey, string>;
  statuses: Record<DerivedStatus, string>;
  accessTypes: Record<AccessType, string>;
  difficulties: Record<TrailDifficulty, string>;
  styles: Record<TrailStyle, string>;
  guideTitle: string;
  guideSubtitle: string;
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
    navAreas: 'Areas',
    navGuide: 'Data Guide',
    fromLabel: 'From (Swiss station / town)',
    fromPlaceholder: 'Search Zürich HB, Lausanne, Lugano...',
    departureLabel: 'Departure',
    maxTransitLabel: 'Max public transit (ÖPNV)',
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
    litOnly: 'Night / lit trails only',
    favoritesOnly: 'Favorites only',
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
    modelEstimateDisclaimer: 'Open-Meteo weather model estimate — not an official groomed depth.',
    freshSnow48h: (cm) => `${cm} cm fresh (48h fcst)`,
    snowmakingNoteTitle: 'Snowmaking / snowfarming possible',
    officialReport: 'Official report',
    liveWebcam: 'Live webcam',
    trailsHeading: (n) => `Mapped trails (${n})`,
    loadingTrails: 'Loading OpenStreetMap nordic trails...',
    retryTrails: 'Retry trail load',
    noOsmTrails: 'No mapped nordic tracks returned for this bounding box.',
    unnamedTrack: 'Unnamed track',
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
    tableSearchPlaceholder: 'Search area or canton...',
    colArea: 'Area',
    colRegion: 'Region',
    colTransit: 'ÖPNV time & transfers',
    colAccess: 'Access',
    colLinks: 'Links',
    loadingTransitCount: (d, t) => `Loading ÖPNV times (${d}/${t})...`,
    transitBusyRetry: 'Transit API busy — retry',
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
      'Switzerland has no single free open API for live cross-country grooming reports. NordicAtlas CH combines four open public services and flags every estimate or gap honestly.',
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
    navAreas: 'Gebiete',
    navGuide: 'Datenquellen',
    fromLabel: 'Ab (Schweizer Bahnhof / Ort)',
    fromPlaceholder: 'Zürich HB, Bern, Chur suchen...',
    departureLabel: 'Abfahrt',
    maxTransitLabel: 'Max. ÖPNV-Reisezeit',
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
    litOnly: 'Nur beleuchtete Loipen',
    favoritesOnly: 'Nur Favoriten',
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
    modelEstimateDisclaimer: 'Open-Meteo-Wettermodell — keine offizielle Loipen-Schneehöhe.',
    freshSnow48h: (cm) => `${cm} cm Neuschnee (48h)`,
    snowmakingNoteTitle: 'Kunstschnee / Schneedepot möglich',
    officialReport: 'Loipenbericht',
    liveWebcam: 'Live-Webcam',
    trailsHeading: (n) => `Loipen auf OSM (${n})`,
    loadingTrails: 'Lade OpenStreetMap-Loipen...',
    retryTrails: 'Erneut laden',
    noOsmTrails: 'Keine erfassten Loipen in diesem Kartenausschnitt.',
    unnamedTrack: 'Unbenannte Loipe',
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
    tableSearchPlaceholder: 'Gebiet oder Kanton suchen...',
    colArea: 'Gebiet',
    colRegion: 'Region',
    colTransit: 'ÖPNV-Zeit & Umstiege',
    colAccess: 'Zugang',
    colLinks: 'Links',
    loadingTransitCount: (d, t) => `Lade ÖPNV-Zeiten (${d}/${t})...`,
    transitBusyRetry: 'ÖPNV-Dienst ausgelastet — erneut versuchen',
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
      'In der Schweiz gibt es keine einheitliche freie API für Live-Loipenberichte. NordicAtlas CH kombiniert vier offene Dienste und weist Schätzungen sowie Datenlücken klar aus.',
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
    navAreas: 'Domaines',
    navGuide: 'Données',
    fromLabel: 'Départ (gare / localité suisse)',
    fromPlaceholder: 'Rechercher Lausanne, Genève, Zürich...',
    departureLabel: 'Départ',
    maxTransitLabel: 'Trajet max (ÖPNV / TP)',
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
    litOnly: 'Pistes nocturnes éclairées',
    favoritesOnly: 'Favoris uniquement',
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
    modelEstimateDisclaimer: 'Estimation modèle Open-Meteo — pas la hauteur officielle damée.',
    freshSnow48h: (cm) => `${cm} cm fraîche (48h)`,
    snowmakingNoteTitle: 'Neige de culture / snowfarming possible',
    officialReport: 'Bulletin officiel',
    liveWebcam: 'Webcam',
    trailsHeading: (n) => `Pistes OSM (${n})`,
    loadingTrails: 'Chargement des pistes nordiques...',
    retryTrails: 'Réessayer',
    noOsmTrails: 'Aucune piste nordique trouvée dans cette zone.',
    unnamedTrack: 'Piste sans nom',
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
    tableSearchPlaceholder: 'Rechercher un domaine ou canton...',
    colArea: 'Domaine',
    colRegion: 'Région',
    colTransit: 'Temps ÖPNV / TP & corr.',
    colAccess: 'Accès',
    colLinks: 'Liens',
    loadingTransitCount: (d, t) => `Calcul ÖPNV / TP (${d}/${t})...`,
    transitBusyRetry: 'API transport occupée — réessayer',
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
      "La Suisse n'a pas d'API publique unique pour les bulletins de pistes. NordicAtlas CH combine quatre services ouverts et signale clairement chaque estimation.",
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
    navAreas: 'Centri',
    navGuide: 'Dati',
    fromLabel: 'Da (stazione / località svizzera)',
    fromPlaceholder: 'Cerca Lugano, Bellinzona, Zürich...',
    departureLabel: 'Partenza',
    maxTransitLabel: 'Tempo max (ÖPNV / TP)',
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
    litOnly: 'Solo piste illuminate',
    favoritesOnly: 'Solo preferiti',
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
    modelEstimateDisclaimer: 'Stima modello Open-Meteo — non è la neve battuta ufficiale.',
    freshSnow48h: (cm) => `${cm} cm fresca (48h)`,
    snowmakingNoteTitle: 'Neve artificiale possibile',
    officialReport: 'Bollettino ufficiale',
    liveWebcam: 'Webcam',
    trailsHeading: (n) => `Piste OSM (${n})`,
    loadingTrails: 'Caricamento piste nordiche...',
    retryTrails: 'Riprova',
    noOsmTrails: 'Nessuna pista mappata in quest’area.',
    unnamedTrack: 'Pista senza nome',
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
    tableSearchPlaceholder: 'Cerca centro o cantone...',
    colArea: 'Centro',
    colRegion: 'Regione',
    colTransit: 'Tempo ÖPNV / TP & cambi',
    colAccess: 'Accesso',
    colLinks: 'Link',
    loadingTransitCount: (d, t) => `Calcolo ÖPNV / TP (${d}/${t})...`,
    transitBusyRetry: 'Servizio trasporti occupato — riprova',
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
      'La Svizzera non offre un’unica API pubblica per i bollettini piste. NordicAtlas CH unisce quattro servizi aperti segnalando con chiarezza stime e lacune.',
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

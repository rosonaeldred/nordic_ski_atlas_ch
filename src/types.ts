export type Language = 'en' | 'de' | 'fr' | 'it';

export type RegionKey =
  | 'jura_romandie'
  | 'central_bern'
  | 'valais'
  | 'graubuenden_engadin'
  | 'ticino'
  | 'eastern_ch';

export type AccessType = 'direct_transit' | 'lift_required' | 'optional_lift';

export type TrailDifficulty = 'easy' | 'medium' | 'hard' | 'unknown';

export type TrailStyle = 'classic' | 'skating' | 'both' | 'unknown';

export type DerivedStatus =
  | 'open'
  | 'likely_closed_no_snow'
  | 'closed'
  | 'no_report';

export type SortKey =
  | 'travelTime'
  | 'openKm'
  | 'totalKm'
  | 'snowDepth'
  | 'altitude';

export type MapBaseLayer = 'grey' | 'color';

export type AppView = 'map' | 'areas' | 'guide';

export interface LiftInfo {
  name: string;
  rideMinutes: number;
  note: string;
  scheduleUrl: string;
}

export interface SkiAreaHub {
  id: string;
  name: string;
  canton: string;
  region: RegionKey;
  localLang: 'de' | 'fr' | 'it';
  lat: number;
  lng: number;
  minAltM: number;
  maxAltM: number;
  catalogTotalKm: number;
  transitStop: string;
  bbox: [number, number, number, number]; // [south, west, north, east]
  accessType: AccessType;
  liftInfo?: LiftInfo;
  hasSnowmaking: boolean;
  snowmakingNote?: string;
  reportUrl: string;
  infosnowId?: number;
  webcamUrl: string;
  webcamLabel?: string;
}

export interface RailAnchor {
  id: string;
  name: string;
  lat: number;
  lng: number;
  transitStop: string;
}

export interface TransitLocation {
  id: string | null;
  name: string;
  coordinate?: {
    x?: number | null; // latitude in transport.opendata.ch
    y?: number | null; // longitude
  };
}

export interface TransitLeg {
  departureName: string;
  arrivalName: string;
  departureTime: string;
  arrivalTime: string;
  category: string;
  number: string;
  operator?: string;
  isWalk: boolean;
  isCableway: boolean;
}

export interface TransitConnection {
  durationMinutes: number;
  transfers: number;
  departureIso: string;
  arrivalIso: string;
  products: string[];
  includesCableway: boolean;
  legs: TransitLeg[];
}

export interface TransitEstimate {
  status: 'ok' | 'error' | 'loading' | 'idle';
  connections: TransitConnection[];
  bestDurationMin: number | null;
  bestTransfers: number | null;
  fetchedAt?: number;
  errorMsg?: string;
}

export interface SnowEstimate {
  snowDepthCm: number;
  temperatureC: number;
  freshSnow48hCm: number;
  updatedAt: string;
  source: 'open_meteo_model';
}

export interface TrailSegment {
  id: string;
  name: string;
  isUnnamed: boolean;
  difficulty: TrailDifficulty;
  style: TrailStyle;
  lit: boolean;
  lengthKm: number;
  coords: [number, number][]; // [lat, lng]
  extraCoords?: [number, number][][];
  osmStatus: 'open' | 'closed' | 'unknown';
  source?: 'osm' | 'club_feed';
  sourceLabel?: string;
  conditionNote?: string;
  updatedAt?: string;
  elevationGainM?: number;
  elevationLossM?: number;
  minEleM?: number;
  maxEleM?: number;
  profile?: ElevationPoint[];
}

export interface ElevationPoint {
  distKm: number;
  eleM: number;
  lat: number;
  lng: number;
}

export interface FilterState {
  maxTravelMin: number;
  minAltitudeM: number;
  minSnowCm: number;
  regions: RegionKey[];
  statuses: DerivedStatus[];
  accessTypes: AccessType[];
  difficulties: TrailDifficulty[];
  styles: TrailStyle[];
  litOnly: boolean;
  favoritesOnly: boolean;
  openKmOnly: boolean;
  lessonFilters: ('private' | 'group' | 'camps')[];
  searchText: string;
}



export enum GulfRegion {
  MGT = 'Middle Gulf (MGT)',
  EGT = 'Eastern Gulf (EGT)',
  UGT = 'Upper Gulf (UGT)',
  LGT = 'Lower Gulf (LGT)',
} 

export type ViewMode = 'DASHBOARD' | 'PANORAMA';

export interface EnvironmentalData {
  sst: number; // Sea Surface Temperature in Celsius
  chlorophyll: number; // Chlorophyll-a in mg/m^3
  salinity: number; // Salinity in ppt
  ph: number; // pH Value
  currentSpeed: number; // m/s
  currentDirection: number; // Degrees 0-360
  region: GulfRegion;
  selectedDate: string; // YYYY-MM-DD (Replaces month)
  harvestDay: number; // Planned harvest day post-spawning
}

export interface SurvivalStatus {
  isSstOptimal: boolean;
  isChlOptimal: boolean;
  isSalinityOptimal: boolean;
  isPhOptimal: boolean;
  isOptimal: boolean;
  message: string;
  score?: number;
}

export interface PhenologyStages {
  juvenileDays: number; // Stage 1: Recruitment to fishery
  maturityDays: number; // Stage 2: Sexual Maturity
}

export interface LarvalPoint {
  id: number;
  lat: number;
  lon: number;
  opacity: number;
}

// Response structure for Open-Meteo
export interface OpenMeteoResponse {
  daily: {
    time: string[];
    temperature_2m_max?: number[];
    wave_height_max?: number[];
  };
  hourly: {
    temperature_2m?: number[];
  }
}

export interface ValidationBenchmark {
  id: string;
  source: string;
  method: string;
  location: GulfRegion;
  inputDate: string;
  inputSst: number;
  observedEvent: string;
  observedDate: string;
  description: string;
}

// NEW: Harvest Advisor Types
export type HarvestAction = 'PROHIBITED' | 'WAIT' | 'HARVEST_OPTIMAL' | 'HARVEST_PREMIUM' | 'CAUTION';

export interface MackerelGrowthProfile {
  ageMonths: number;
  lengthCm: number;
  weightGrams: number; 
  stage: string;
  description: string;
  marketStatus: string;
  isCatchableSize: boolean;
  actionRecommendation: HarvestAction;
  growthRateStatus: 'Slow' | 'Normal' | 'Fast';
  researchCitation?: string; // New field for specific paper reference
}

export interface RegulatoryStatus {
  isOpenSeason: boolean;
  closureName?: string;
  message: string;
  isSpawningPeak: boolean;
  spawningIntensity: number; // 0-100% representing biological spawning activity
  managementRationale: string; // Explanation of why fishing is allowed/banned
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
}

export interface SeasonalMetric {
  monthName: string;
  monthIndex: number; // 1-12
  avgLength: number; // cm
  avgWeight: number; // grams
  status: string; // "Juvenile", "Growing", "Harvestable"
  isReference: boolean; // True if data comes directly from PDF Table/Fig 89
}

// NEW: Stock Assessment Types for Kobe Plot
export interface StockStatusPoint {
  year: number;
  b_bmsy: number; // Biomass / Biomass at MSY (Target > 1.0)
  f_fmsy: number; // Fishing Mortality / Mortality at MSY (Target < 1.0)
  status: 'Safe' | 'Overfishing' | 'Overfished' | 'Collapsed' | 'Recovering';
}

export interface VbgfParams {
  L_inf: number; // Asymptotic length (cm)
  K: number;     // Growth coefficient (1/year)
  t0: number;    // Theoretical age at size 0
}
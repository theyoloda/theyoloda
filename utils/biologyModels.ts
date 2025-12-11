import { GulfRegion, EnvironmentalData, SurvivalStatus, PhenologyStages, LarvalPoint, ValidationBenchmark, MackerelGrowthProfile, RegulatoryStatus, HarvestAction, SeasonalMetric, StockStatusPoint, VbgfParams } from '../types';

// --- CONSTANTS ---

export const GULF_SUBREGIONS: Record<GulfRegion, number[][]> = {
  [GulfRegion.UGT]: [[13.2, 100.5], [13.0, 100.2], [13.0, 100.8], [12.8, 100.5]],
  [GulfRegion.MGT]: [[10.5, 99.8], [10.8, 99.5], [10.2, 100.0], [10.5, 99.2]],
  [GulfRegion.LGT]: [[8.5, 101.5], [8.8, 101.2], [8.2, 101.8], [8.5, 100.8]],
  [GulfRegion.EGT]: [[11.8, 102.2], [12.0, 102.5], [11.5, 101.8], [11.8, 102.8]]
};

export const GULF_WATER_POLYGON: number[][] = [
    [13.5, 100.5], [12.0, 102.0], [9.0, 102.5], [6.0, 102.0], [6.0, 100.0], [8.0, 99.5], [10.0, 99.0], [12.0, 99.5], [13.5, 100.5]
];

export const LITERATURE_BENCHMARKS: ValidationBenchmark[] = [
  { id: 'lit-1', source: 'Boonprakob (1972)', method: 'Larval Survey', location: GulfRegion.UGT, inputDate: '2023-10-15', inputSst: 29.0, observedEvent: 'Peak Density', observedDate: '2023-10-18', description: 'Historical spawning peak' },
  { id: 'lit-2', source: 'Koolkalya (2020)', method: 'Otolith', location: GulfRegion.MGT, inputDate: '2023-02-01', inputSst: 28.5, observedEvent: 'Recruitment', observedDate: '2023-04-15', description: 'Growth rate validation' }
];

export const SEASONAL_GROWTH_REFERENCE: SeasonalMetric[] = [
    { monthName: "Jan", monthIndex: 1, avgLength: 10.5, avgWeight: 20, status: "Juvenile", isReference: true },
    { monthName: "Feb", monthIndex: 2, avgLength: 12.0, avgWeight: 35, status: "Growing", isReference: true },
    { monthName: "Mar", monthIndex: 3, avgLength: 14.5, avgWeight: 55, status: "Growing", isReference: true },
    { monthName: "Apr", monthIndex: 4, avgLength: 16.5, avgWeight: 80, status: "Harvestable", isReference: true },
    { monthName: "May", monthIndex: 5, avgLength: 17.5, avgWeight: 95, status: "Mature", isReference: true },
    { monthName: "Jun", monthIndex: 6, avgLength: 18.2, avgWeight: 110, status: "Premium", isReference: true },
    { monthName: "Jul", monthIndex: 7, avgLength: 18.8, avgWeight: 120, status: "Premium", isReference: true },
    { monthName: "Aug", monthIndex: 8, avgLength: 19.2, avgWeight: 130, status: "Premium", isReference: true },
    { monthName: "Sep", monthIndex: 9, avgLength: 18.0, avgWeight: 105, status: "Mixed", isReference: true },
    { monthName: "Oct", monthIndex: 10, avgLength: 15.0, avgWeight: 60, status: "Recruitment", isReference: true },
    { monthName: "Nov", monthIndex: 11, avgLength: 12.5, avgWeight: 40, status: "Juvenile", isReference: true },
    { monthName: "Dec", monthIndex: 12, avgLength: 11.0, avgWeight: 25, status: "Juvenile", isReference: true }
];

// --- HATCHING MODELS ---

export const calculateHatchingTime = (temp: number): number => {
  const a = 51.85;
  const b = -0.2756;
  return a * Math.pow(temp, b);
};

interface HatchRParams {
  a: number; 
  b: number; 
}

const MACKEREL_HATCHR_PARAMS: HatchRParams = {
  a: 500,  
  b: 12.0  
};

export const calculateHatchREffectiveValue = (temp: number): number => {
  const { a, b } = MACKEREL_HATCHR_PARAMS;
  if (temp <= b) return 0;
  
  const lnA = Math.log(a);
  const lnTminusB = Math.log(temp - b);
  const daysToHatch = Math.exp(lnA - lnTminusB);
  const hoursToHatch = daysToHatch; 
  
  return 1 / hoursToHatch;
};

export const generateEffectiveValueCurve = () => {
    const data = [];
    for (let t = 24; t <= 34; t += 0.5) {
        const ev = calculateHatchREffectiveValue(t);
        data.push({
            temp: t,
            effectiveValue: parseFloat(ev.toFixed(4))
        });
    }
    return data;
};

export const simulateDevelopmentTrajectory = (avgSst: number) => {
  const amplitude = 1.5; 
  const period = 24; 
  const simulationHours = 36; 
  const trajectoryData = [];

  let cumulativeDynamic = 0;
  let cumulativeStatic = 0;

  const staticEvPerHour = calculateHatchREffectiveValue(avgSst);

  let exactHatchHourDynamic: number | null = null;
  let exactHatchHourStatic: number | null = null;

  for (let h = 0; h <= simulationHours; h++) {
    const currentTemp = avgSst + amplitude * Math.sin((2 * Math.PI * h) / period);
    const dynamicEv = calculateHatchREffectiveValue(currentTemp);

    cumulativeDynamic += dynamicEv;
    cumulativeStatic += staticEvPerHour;

    if (cumulativeDynamic >= 1.0 && exactHatchHourDynamic === null) {
        const prevVal = cumulativeDynamic - dynamicEv;
        const fraction = (1.0 - prevVal) / (cumulativeDynamic - prevVal);
        exactHatchHourDynamic = h - 1 + fraction;
        cumulativeDynamic = 1.0; 
    } else if (cumulativeDynamic > 1.0) {
        cumulativeDynamic = 1.0;
    }

    if (cumulativeStatic >= 1.0 && exactHatchHourStatic === null) {
        const prevVal = cumulativeStatic - staticEvPerHour;
        const fraction = (1.0 - prevVal) / (cumulativeStatic - prevVal);
        exactHatchHourStatic = h - 1 + fraction;
        cumulativeStatic = 1.0;
    } else if (cumulativeStatic > 1.0) {
        cumulativeStatic = 1.0;
    }

    trajectoryData.push({
        hour: h,
        temp: parseFloat(currentTemp.toFixed(2)),
        dynamicProgress: parseFloat((cumulativeDynamic * 100).toFixed(1)),
        staticProgress: parseFloat((cumulativeStatic * 100).toFixed(1))
    });
  }

  return { 
      trajectoryData, 
      exactHatchHourDynamic: exactHatchHourDynamic || simulationHours,
      exactHatchHourStatic: exactHatchHourStatic || simulationHours,
      avgSst 
  };
};

export const calculateHatchingDates = (spawnDateStr: string, hatchingHours: number): { start: Date, end: Date } => {
  const spawnDate = new Date(spawnDateStr);
  spawnDate.setHours(6, 0, 0, 0); 
  const varianceHours = 1.5;
  const medianHatchTime = spawnDate.getTime() + (hatchingHours * 60 * 60 * 1000);
  const start = new Date(medianHatchTime - (varianceHours * 60 * 60 * 1000));
  const end = new Date(medianHatchTime + (varianceHours * 60 * 60 * 1000));
  return { start, end };
};

export const getPhenologyStages = (temp: number, useAi: boolean): PhenologyStages => {
  const baseJuv = 75;
  const baseMat = 135;

  if (!useAi) {
    return { juvenileDays: baseJuv, maturityDays: baseMat };
  }

  let adj = 0;
  if (temp >= 28 && temp <= 31.5) {
     adj = (temp - 29.0) * 3.5; 
  } else if (temp > 31.5) {
     adj = (31.5 - 29.0) * 3.5 - (temp - 31.5) * 6.0; 
  } else if (temp < 28) {
     adj = (temp - 29.0) * 2.5; 
  }

  return { 
      juvenileDays: Math.floor(Math.max(60, baseJuv - adj)), 
      maturityDays: Math.floor(Math.max(120, baseMat - adj)) 
  };
};

// --- SURVIVAL & ENVIRONMENT ---

export const checkSurvivalStatus = (data: EnvironmentalData, useAi: boolean): SurvivalStatus => {
    let score = 100;
    const msgs = [];
    
    // 1. SST
    const isSstOptimal = data.sst >= 28 && data.sst <= 30.5;
    if (!isSstOptimal) {
        if (data.sst > 32.5) { score -= 50; msgs.push("Critical Thermal Stress (>32.5°C)"); }
        else if (data.sst > 30.5) { score -= 15; msgs.push("High Temp Stress"); }
        else if (data.sst < 27) { score -= 10; msgs.push("Growth Retardation (Cold)"); }
        else { score -= 5; msgs.push("Sub-optimal Temp"); }
    }

    // 2. Salinity
    const isSalinityOptimal = data.salinity >= 27 && data.salinity <= 33.5;
    if (!isSalinityOptimal) {
        if (data.salinity < 20) { score -= 60; msgs.push("Lethal Freshwater Influx (<20ppt)"); }
        else if (data.salinity < 27) { score -= 25; msgs.push("Low Salinity (Sinking Eggs)"); }
        else if (data.salinity > 34) { score -= 10; msgs.push("Hypersalinity"); }
    }

    // 3. Chlorophyll
    const isChlOptimal = data.chlorophyll >= 0.2 && data.chlorophyll <= 3.0;
    if (!isChlOptimal) {
        if (data.chlorophyll < 0.1) { score -= 20; msgs.push("Starvation Risk (Low Plankton)"); }
        else if (data.chlorophyll > 5.0) { score -= 30; msgs.push("Eutrophication/Hypoxia Risk"); }
    }
    
    // 4. pH
    const isPhOptimal = data.ph >= 7.8 && data.ph <= 8.4;
    if (!isPhOptimal) {
        score -= 20;
        msgs.push("pH Imbalance (Acidification/Alkalinity)");
    }

    return {
        isSstOptimal,
        isChlOptimal,
        isSalinityOptimal,
        isPhOptimal,
        isOptimal: score >= 80,
        message: msgs.length > 0 ? msgs.join(" | ") : "Optimal Environmental Window",
        score: Math.max(0, score)
    };
};

// SIMULATION ENGINE WITH BIOGEOCHEMICAL COUPLING
export const simulateGulfEnvironment = (month: number) => {
    const regions = [GulfRegion.UGT, GulfRegion.MGT, GulfRegion.LGT, GulfRegion.EGT];
    const output: any = {};
    const isSWMonsoon = month >= 5 && month <= 10; 

    regions.forEach(r => {
        let sst = 29.0;
        let salinity = 31.0;
        let chla = 0.5;
        let ph = 8.1;
        let speed = 0.4;
        let direction = 45;

        // Regional Baselines
        if (r === GulfRegion.UGT) {
            if (isSWMonsoon) {
                salinity = 26.0; // Runoff
                chla = 2.5; 
                direction = 200;
                sst = 30.0;
            } else {
                salinity = 30.0;
                chla = 1.2;
                direction = 45;
                sst = 28.5;
            }
        } else if (r === GulfRegion.MGT) {
            sst = isSWMonsoon ? 29.5 : 28.8;
            salinity = 31.5;
            chla = 0.8;
            direction = isSWMonsoon ? 220 : 60;
        } else if (r === GulfRegion.LGT) {
            sst = 29.8;
            salinity = 32.5;
            chla = 0.4;
            direction = isSWMonsoon ? 270 : 90;
        } else { // EGT
            sst = 29.2;
            salinity = 31.0;
            chla = 1.0;
            direction = isSWMonsoon ? 210 : 30;
        }

        // --- REALISTIC INTER-VARIABLE CORRELATIONS ---
        
        // 1. Runoff Correlation: Low Salinity -> High Nutrient Loading (Chlorophyll)
        // If salinity drops due to runoff, it carries nutrients, causing blooms.
        if (salinity < 28.0) {
            const freshWaterFactor = 28.0 - salinity;
            // Add dynamic variation
            chla += (freshWaterFactor * 0.4); 
        }

        // 2. Thermal Acidification & Gas Solubility: High SST -> Lower Solubility -> Slight pH Drop
        if (sst > 30.5) {
            const heatStress = sst - 30.5;
            ph -= (heatStress * 0.04);
        }
        
        // 3. Inverse Chl-pH relation (Respiration vs Photosynthesis)
        // High Chl typically raises pH during day (photosynthesis), lowers at night.
        // We'll simulate a slight pH boost for high productivity zones (Daytime assumption)
        if (chla > 2.0) {
            ph += 0.1;
        }

        // Clamp to physical limits
        chla = Math.min(8.0, Math.max(0.1, parseFloat(chla.toFixed(2))));
        ph = Math.min(9.0, Math.max(7.4, parseFloat(ph.toFixed(2))));
        sst = Math.min(34.0, Math.max(25.0, parseFloat(sst.toFixed(1))));

        output[r] = { sst, salinity, chla, ph, speed, direction };
    });

    return output;
};

export const calculateEggDensity = (region: GulfRegion, month: number, sst: number, chlorophyll: number = 0.5): number => {
    // 1. Seasonal Base (Spawning Peaks)
    let density = 50;
    // Peak 1: Feb-Mar
    if (month >= 2 && month <= 3) density = 150;
    // Peak 2: Jun-Aug
    if (month >= 6 && month <= 8) density = 120;
    
    // 2. Temperature Modifier (Optimal Window 28-30)
    let tempMod = 1.0;
    if (sst >= 28.0 && sst <= 30.5) tempMod = 1.3; // Boost
    else if (sst > 32.0) tempMod = 0.3; // Crash
    else if (sst < 27.0) tempMod = 0.6; // Slow

    // 3. Food Availability Modifier (Chlorophyll) - DYNAMIC LINKING
    // Fish spawn more in nutrient-rich areas (but not eutrophic)
    // Continuous variable scaling for realistic slider response
    let foodMod = 1.0;
    
    // Sigmoid-like response to Chl-a
    // Optimal range 0.5 - 3.0
    if (chlorophyll < 0.2) {
        foodMod = 0.3; // Starvation zone
    } else if (chlorophyll >= 0.2 && chlorophyll <= 3.0) {
        // Linear increase in optimal zone
        foodMod = 1.0 + ((chlorophyll - 0.2) * 0.3); 
    } else if (chlorophyll > 3.0) {
        // Drop off due to hypoxia risk
        foodMod = Math.max(0.5, 1.8 - ((chlorophyll - 3.0) * 0.5));
    }

    return Math.floor(density * tempMod * foodMod);
};

export const getSimulatedSalinity = (region: GulfRegion, month: number): number => {
    const env = simulateGulfEnvironment(month);
    return parseFloat(env[region].salinity.toFixed(1));
};

export const generateLarvalDistribution = (region: GulfRegion, viability: number, month: number): LarvalPoint[] => {
    const count = Math.floor(viability / 2) + 10;
    const points: LarvalPoint[] = [];
    const bounds = GULF_SUBREGIONS[region];
    
    for (let i = 0; i < count; i++) {
        const latBase = (bounds[0][0] + bounds[2][0]) / 2;
        const lonBase = (bounds[0][1] + bounds[1][1]) / 2;
        
        // Dispersion logic
        const spread = 0.3;
        const lat = latBase + (Math.random() * spread - spread/2);
        const lon = lonBase + (Math.random() * spread - spread/2);
        
        points.push({
            id: i,
            lat,
            lon,
            opacity: Math.random() * 0.5 + 0.5
        });
    }
    return points;
};

export const getRegulatoryStatus = (region: GulfRegion, dateStr: string): RegulatoryStatus => {
    const month = new Date(dateStr).getMonth() + 1;
    
    // Simplistic Gulf Closures
    // 1. UGT Closure: Jun-Jul or Sep-Oct depending on sub-zone
    // 2. MGT (Chumphon): Feb 15 - May 15
    
    if (region === GulfRegion.MGT && (month >= 2 && month <= 5)) {
        return {
            isOpenSeason: false,
            closureName: "Gulf Closure (Phase 1)",
            message: "Main spawning season closure (Feb 15 - May 15). Strict gear restrictions.",
            isSpawningPeak: true,
            spawningIntensity: 95,
            managementRationale: "Protecting broodstock during peak spawning.",
            severity: "HIGH"
        };
    }

    if (region === GulfRegion.UGT && (month === 6 || month === 7)) {
        return {
            isOpenSeason: false,
            closureName: "Upper Gulf Closure",
            message: "Post-spawning larval protection (Inner Gulf).",
            isSpawningPeak: false,
            spawningIntensity: 60,
            managementRationale: "Protecting juveniles (Pla Tu Sao).",
            severity: "MEDIUM"
        };
    }

    return {
        isOpenSeason: true,
        message: "Open fishing season. Standard gear regulations apply.",
        isSpawningPeak: false,
        spawningIntensity: 20,
        managementRationale: "Standard stock maintenance.",
        severity: "NONE"
    };
};

export const getMackerelGrowthProfile = (harvestDay: number, dateStr: string, sst: number, region: GulfRegion): MackerelGrowthProfile => {
    const month = new Date(dateStr).getMonth() + 1;
    
    // Von Bertalanffy Growth Function (approx for Rastrelliger)
    // L(t) = L_inf * (1 - exp(-K * (t - t0)))
    const L_inf = 21.5;
    const K_base = 3.2; // Annual
    
    // Temp effect on K
    let K = K_base;
    if (sst > 29) K *= 1.1; // Faster metabolism
    if (sst < 27) K *= 0.8;

    const t_years = harvestDay / 365;
    const length = L_inf * (1 - Math.exp(-K * t_years));
    const weight = 0.008 * Math.pow(length, 3.1); // W = aL^b

    // Classification
    let stage = "Juvenile";
    let action: HarvestAction = 'PROHIBITED';
    let status = "Slow";

    if (length < 15.0) {
        stage = "Juvenile";
        action = 'PROHIBITED';
    } else if (length < 16.2) {
        stage = "Adolescent";
        action = 'WAIT';
    } else if (length < 18.0) {
        stage = "Mature";
        action = 'HARVEST_OPTIMAL';
    } else {
        stage = "Spawner";
        action = 'HARVEST_PREMIUM';
    }
    
    if (K > K_base) status = "Fast";
    
    return {
        ageMonths: parseFloat((harvestDay / 30).toFixed(1)),
        lengthCm: parseFloat(length.toFixed(1)),
        weightGrams: Math.floor(weight),
        stage,
        description: `Predicted size at day ${harvestDay}`,
        marketStatus: stage,
        isCatchableSize: length > 16.0,
        actionRecommendation: action,
        growthRateStatus: status as any,
        researchCitation: "FAO/SEAFDEC 2020"
    };
};

export const getStockStatusHistory = (): StockStatusPoint[] => {
    return [
        { year: 2018, b_bmsy: 1.2, f_fmsy: 0.8, status: 'Safe' },
        { year: 2019, b_bmsy: 1.1, f_fmsy: 0.9, status: 'Safe' },
        { year: 2020, b_bmsy: 0.9, f_fmsy: 1.1, status: 'Overfishing' },
        { year: 2021, b_bmsy: 0.8, f_fmsy: 1.3, status: 'Overfished' },
        { year: 2022, b_bmsy: 0.85, f_fmsy: 0.95, status: 'Recovering' },
        { year: 2023, b_bmsy: 0.95, f_fmsy: 0.85, status: 'Recovering' }
    ];
};

export const getConservationZones = () => {
    return [
        { type: 'MPA', coordinates: [[11.5, 99.5], [11.8, 99.8], [11.2, 100.0]] }, // Ang Thong
        { type: 'Mangrove', coordinates: [[13.0, 100.5], [13.2, 100.8], [12.8, 100.9]] }
    ];
};

export const generateDynamicSpawningBoundary = (region: GulfRegion, sst: number, month: number) => {
    // Return a simplified polygon roughly around the region centroid
    const center = GULF_SUBREGIONS[region][0];
    const r = 0.5 + (sst > 29 ? 0.2 : 0);
    return [
        [center[0] + r, center[1] - r],
        [center[0] + r, center[1] + r],
        [center[0] - r, center[1] + r],
        [center[0] - r, center[1] - r]
    ];
};

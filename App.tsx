import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { HatchingChart } from './components/HatchingChart';
import { SurvivalGauge } from './components/SurvivalGauge';
import { RecruitmentChart } from './components/RecruitmentChart';
import { AiAnalysis } from './components/AiAnalysis';
import { LarvalDensityMap } from './components/LarvalDensityMap';
import { HindcastValidation } from './components/HindcastValidation';
import { HarvestAdvisor } from './components/HarvestAdvisor';
import { SeasonalGrowthChart } from './components/SeasonalGrowthChart';
import { KobePlot } from './components/KobePlot';
import { DataMetadata } from './components/DataMetadata';
import { GulfPanorama } from './components/GulfPanorama';
import { DevelopmentTrajectory } from './components/DevelopmentTrajectory'; 
import { ScientificMethodology } from './components/ScientificMethodology';
import { DataInspector } from './components/DataInspector'; 
import { EnvironmentalData, GulfRegion, ViewMode } from './types';
import { checkSurvivalStatus, calculateHatchingTime, getPhenologyStages, getSimulatedSalinity, generateLarvalDistribution, calculateHatchingDates, getMackerelGrowthProfile, calculateEggDensity } from './utils/biologyModels';
import { AlertTriangle, AlertCircle, CheckCircle, FlaskConical } from 'lucide-react';

const App: React.FC = () => {
  const [envData, setEnvData] = useState<EnvironmentalData>({
    sst: 29.5,
    chlorophyll: 0.7,
    salinity: 31.0, 
    ph: 8.1,
    currentSpeed: 0.5,
    currentDirection: 45,
    region: GulfRegion.MGT,
    selectedDate: new Date().toISOString().split('T')[0], // Today as YYYY-MM-DD
    harvestDay: 160 // Updated: Default to ~5.3 months (Realistic Catch Age)
  });

  const [useAi, setUseAi] = useState(true);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('DASHBOARD');

  // Derived Month from Selected Date for seasonality logic
  const currentMonth = useMemo(() => {
    return new Date(envData.selectedDate).getMonth() + 1;
  }, [envData.selectedDate]);

  // Real-time Simulation Effect (pH, SST, Currents fluctuations)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLiveMode) {
      interval = setInterval(() => {
        setEnvData(prev => {
          // Micro-fluctuations for pH: +/- 0.05
          const deltaPh = (Math.random() * 0.1) - 0.05;
          let newPh = parseFloat((prev.ph + deltaPh).toFixed(2));
          
          // Constrain pH to realistic sea values
          if (newPh < 7.0) newPh = 7.0;
          if (newPh > 9.0) newPh = 9.0;

          // Micro-fluctuations for SST: +/- 0.02
          const deltaSst = (Math.random() * 0.04) - 0.02;
          let newSst = parseFloat((prev.sst + deltaSst).toFixed(2));
          
          // Micro-fluctuations for Current Speed
          const deltaSpeed = (Math.random() * 0.1) - 0.05;
          let newSpeed = parseFloat(Math.max(0.1, prev.currentSpeed + deltaSpeed).toFixed(2));

          return {
            ...prev,
            ph: newPh,
            sst: newSst,
            currentSpeed: newSpeed
          };
        });
      }, 1000); // Update every 1 second
    }
    return () => clearInterval(interval);
  }, [isLiveMode]);

  // Auto-update salinity based on region/month simulation logic (if user changes date/region)
  useEffect(() => {
    const simulatedSalinity = getSimulatedSalinity(envData.region, currentMonth);
    // Only auto-update salinity if the user hasn't drastically manually changed it 
    // (Basic heuristic: if difference is huge, maybe user is testing extreme case. 
    // But for "connected" feel, we let model drive baseline, user fine-tunes)
    // Here we just set baseline for realism when switching regions.
    // However, if we want sliders to stick, we might remove this. 
    // The prompt asks for interconnectedness. 
    // Let's rely on the Biology Model's internal correlations for the calculation side, 
    // but here we allow the user to see the "default" for a new region.
    setEnvData(prev => ({ ...prev, salinity: simulatedSalinity }));
  }, [envData.region, currentMonth]);

  // 1. Calculate Biological Models
  const survivalStatus = checkSurvivalStatus(envData, useAi);
  const hatchingTime = calculateHatchingTime(envData.sst);
  const phenologyStages = getPhenologyStages(envData.sst, useAi);
  
  // 2. CENTRALIZED GROWTH CALCULATION
  // Links: Harvest Day + Date + SST + Region -> Growth Profile
  const growthProfile = useMemo(() => {
     return getMackerelGrowthProfile(envData.harvestDay, envData.selectedDate, envData.sst, envData.region);
  }, [envData.harvestDay, envData.selectedDate, envData.sst, envData.region]);

  // 3. Predicted Egg Density (New Feature)
  const eggDensity = useMemo(() => {
    // UPDATED: Now depends on Chlorophyll as well
    return calculateEggDensity(envData.region, currentMonth, envData.sst, envData.chlorophyll);
  }, [envData.region, currentMonth, envData.sst, envData.chlorophyll]);

  // Calculate Hatching Dates
  const hatchingDates = useMemo(() => {
    return calculateHatchingDates(envData.selectedDate, hatchingTime);
  }, [envData.selectedDate, hatchingTime]);

  // 4. Generate Larval Cloud Data (Memoized)
  const larvalPoints = useMemo(() => {
    return generateLarvalDistribution(
        envData.region, 
        survivalStatus.score || 0, 
        currentMonth
    );
  }, [envData.region, currentMonth, survivalStatus.score]);

  // 5. Validation Logic
  const isUpperGulfRunoff = envData.region === GulfRegion.UGT && (currentMonth === 9 || currentMonth === 10) && envData.salinity < 27.0;
  
  // pH Hard Constraint (Logistics)
  const isPhLogisticsRisk = envData.ph < 7.8 || envData.ph > 8.4;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100">
      <Sidebar 
        data={envData} 
        onChange={setEnvData} 
        useAi={useAi} 
        onToggleAi={setUseAi} 
        isLiveMode={isLiveMode}
        onToggleLive={setIsLiveMode}
        viewMode={viewMode}
        onToggleView={setViewMode}
      />
      
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2 tracking-wide">
              Mackerel Phenology Intelligence
              {useAi && <span className="bg-indigo-600/30 border border-indigo-500 text-indigo-300 text-xs px-2 py-1 rounded-full font-bold animate-pulse">AI ACTIVE</span>}
              {isLiveMode && <span className="bg-red-900/40 border border-red-500 text-red-300 text-xs px-2 py-1 rounded-full font-bold animate-pulse flex items-center gap-1"><span className="w-2 h-2 bg-red-500 rounded-full"></span> LIVE</span>}
            </h2>
            <p className="text-slate-400 text-sm">Real-time biological surveillance for *Rastrelliger brachysoma* (Short Mackerel)</p>
          </div>
        </header>

        {viewMode === 'PANORAMA' ? (
           <div className="animate-in fade-in duration-500">
              <GulfPanorama 
                currentDate={envData.selectedDate} 
                harvestDay={envData.harvestDay} 
                isLiveMode={isLiveMode} 
                activeEnvData={envData}
              />
           </div>
        ) : (
           <div className="animate-in fade-in duration-500">
                {/* 1. Decision Support System (Highest Importance) */}
                <div className="mb-8">
                  <HarvestAdvisor data={envData} growthProfile={growthProfile} />
                </div>

                {/* 2. Scientific Methodology (The "Committee" Requirement) */}
                <ScientificMethodology />

                {/* Dynamic Alerts Section */}
                <div className="space-y-3 mb-8">
                  {isPhLogisticsRisk && (
                    <div className="p-4 bg-red-900/30 border-l-4 border-red-600 rounded-r-lg flex items-start gap-3 shadow-lg backdrop-blur-sm animate-pulse">
                        <FlaskConical className="text-red-500 mt-0.5" size={20} />
                        <div>
                          <h4 className="font-bold text-red-200">LOGISTICS ALERT: Water Quality Failure</h4>
                          <p className="text-sm text-red-300">
                            pH Value ({envData.ph.toFixed(2)}) is outside safety limits (7.8 - 8.4). 
                            Risk of spoilage in RSW systems. <strong>Do not extract seawater.</strong>
                          </p>
                        </div>
                    </div>
                  )}

                  {isUpperGulfRunoff && (
                     <div className="p-4 bg-amber-900/30 border-l-4 border-amber-500 rounded-r-lg flex items-start gap-3 animate-in slide-in-from-top-2">
                       <AlertTriangle className="text-amber-500 mt-0.5" size={20} />
                       <div>
                         <h4 className="font-bold text-amber-200">Freshwater Runoff Risk</h4>
                         <p className="text-sm text-amber-300">
                           Upper Gulf (Sep-Oct) low salinity detected ({envData.salinity} ppt). High risk of egg sinking.
                         </p>
                       </div>
                     </div>
                  )}
                </div>

                {/* Maps and Gauges Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <div className="lg:col-span-2 min-h-[500px]">
                    <LarvalDensityMap 
                        larvae={larvalPoints} 
                        region={envData.region} 
                        month={currentMonth}
                        sst={envData.sst}
                        chlorophyll={envData.chlorophyll}
                        salinity={envData.salinity}
                        ph={envData.ph} 
                        viabilityScore={survivalStatus.score || 0}
                        hatchingWindow={hatchingDates}
                    />
                  </div>
                  <div className="flex flex-col gap-6">
                     <SurvivalGauge 
                        status={survivalStatus} 
                        growthProfile={growthProfile} 
                        eggDensity={eggDensity} 
                     />
                     <SeasonalGrowthChart currentDateStr={envData.selectedDate} growthProfile={growthProfile} />
                     <KobePlot />
                  </div>
                </div>
                
                {/* Data Provenance Section */}
                <div className="mb-8">
                    <DataMetadata data={envData} isLiveMode={isLiveMode} />
                </div>

                {/* 3 Phases Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* Phase 1: Hatching (Advanced) */}
                  <DevelopmentTrajectory currentSst={envData.sst} /> 
                  
                  {/* Phase 2: Recruitment */}
                  <RecruitmentChart 
                    stages={phenologyStages} 
                    useAi={useAi} 
                    harvestDay={envData.harvestDay} 
                  />
                </div>
                
                <div className="mb-8 opacity-50 hover:opacity-100 transition-opacity">
                   <HatchingChart currentTemp={envData.sst} />
                   <p className="text-[10px] text-center text-slate-500 mt-2">Legacy Power Law Model (Reference)</p>
                </div>

                {/* Validation Section */}
                <div className="mb-8">
                  <HindcastValidation />
                </div>

                {/* AI Analysis Section */}
                <div className="mb-8">
                  <AiAnalysis 
                    data={envData} 
                    status={survivalStatus} 
                    stages={phenologyStages} 
                  />
                </div>

                {/* NEW: DATA INSPECTOR & EXPORT (For Professor) */}
                <div className="mb-8">
                    <DataInspector 
                        data={envData} 
                        growthProfile={growthProfile} 
                        status={survivalStatus} 
                    />
                </div>
           </div>
        )}

      </main>
    </div>
  );
};

export default App;
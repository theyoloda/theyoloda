import React, { useMemo, useState, useEffect } from 'react';
import { GulfRegion, LarvalPoint, EnvironmentalData } from '../types';
import { LarvalDensityMap } from './LarvalDensityMap';
import { checkSurvivalStatus, getRegulatoryStatus, simulateGulfEnvironment, generateLarvalDistribution, calculateEggDensity } from '../utils/biologyModels';
import { CheckCircle2, AlertTriangle, Map, Navigation, ShieldCheck, CircleDot, Siren, Gavel, FileWarning, Anchor } from 'lucide-react';

interface GulfPanoramaProps {
  currentDate: string;
  harvestDay: number;
  isLiveMode: boolean;
  activeEnvData: EnvironmentalData;
}

export const GulfPanorama: React.FC<GulfPanoramaProps> = ({ currentDate, harvestDay, isLiveMode, activeEnvData }) => {
  const [liveTrigger, setLiveTrigger] = useState(0);
  const month = new Date(currentDate).getMonth() + 1;

  // Live Mode Simulation Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLiveMode) {
      interval = setInterval(() => {
        setLiveTrigger(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLiveMode]);

  // 1. Calculate Data for ALL regions
  const allRegionsData = useMemo(() => {
    const regions = [GulfRegion.UGT, GulfRegion.MGT, GulfRegion.LGT, GulfRegion.EGT];
    const result: Record<GulfRegion, { 
      env: any, 
      status: any, 
      regulation: any,
      larvae: LarvalPoint[],
      score: number,
      eggDensity: number 
    }> = {} as any;

    // Get Simulated Baseline for all regions
    const simulatedEnv = simulateGulfEnvironment(month);

    regions.forEach(region => {
       // --- CRITICAL OVERRIDE: LINK DASHBOARD SLIDERS TO PANORAMA ---
       // If the region matches the one selected by the user, we use their custom values (activeEnvData).
       // Otherwise, we use the background simulation.
       let env;
       
       if (region === activeEnvData.region) {
           env = {
               sst: activeEnvData.sst,
               chlorophyll: activeEnvData.chlorophyll,
               salinity: activeEnvData.salinity,
               ph: activeEnvData.ph,
               speed: activeEnvData.currentSpeed,
               direction: activeEnvData.currentDirection
           };
       } else {
           env = simulatedEnv[region];
           // Add slight jitter if in live mode for realism
           if (isLiveMode) {
               env.sst += (Math.random() * 0.1 - 0.05);
               env.speed = Math.max(0, env.speed + (Math.random() * 0.1 - 0.05));
           }
       }

       // Construct a partial envData object for model checking
       const envData: EnvironmentalData = {
           region,
           selectedDate: currentDate,
           harvestDay,
           sst: Number(env.sst.toFixed(2)),
           chlorophyll: env.chlorophyll || env.chla, // Handling naming difference from simulation output
           salinity: env.salinity,
           ph: env.ph,
           currentSpeed: Number(env.speed.toFixed(2)),
           currentDirection: env.direction
       };

       const status = checkSurvivalStatus(envData, true); // Use AI model logic
       const regulation = getRegulatoryStatus(region, currentDate);
       const larvae = generateLarvalDistribution(region, status.score || 0, month);
       
       // New: Calculate Egg Density with Chlorophyll influence
       const eggDensity = calculateEggDensity(region, month, envData.sst, envData.chlorophyll);

       result[region] = {
           env: envData,
           status,
           regulation,
           larvae,
           score: status.score || 0,
           eggDensity
       };
    });
    return result;
  }, [currentDate, harvestDay, month, liveTrigger, isLiveMode, activeEnvData]);

  // Transform data for Map component
  const mapDataPayload = useMemo(() => {
     const payload: Record<GulfRegion, { 
       larvae: LarvalPoint[], 
       viability: number, 
       sst: number,
       chlorophyll: number,
       salinity: number,
       ph: number,
       advisoryAction: string,
       advisoryLevel: 'SAFE' | 'WARNING' | 'CRITICAL' | 'CLOSED'
     }> = {} as any;

     Object.keys(allRegionsData).forEach((key) => {
         const k = key as GulfRegion;
         const data = allRegionsData[k];
         
         let action = "ALLOW FISHING";
         let level: 'SAFE' | 'WARNING' | 'CRITICAL' | 'CLOSED' = 'SAFE';

         if (!data.regulation.isOpenSeason) {
             action = "LEGALLY CLOSED";
             level = 'CLOSED';
         } else {
             if (data.eggDensity > 250) {
                 action = "EMERGENCY CLOSE";
                 level = 'CRITICAL';
             } else if (data.eggDensity > 100) {
                 action = "RESTRICT GEAR";
                 level = 'WARNING';
             } else {
                 action = "ALLOW FISHING";
                 level = 'SAFE';
             }
         }

         payload[k] = {
             larvae: data.larvae,
             viability: data.score,
             sst: data.env.sst,
             chlorophyll: data.env.chlorophyll,
             salinity: data.env.salinity,
             ph: data.env.ph,
             advisoryAction: action,
             advisoryLevel: level
         };
     });
     return payload;
  }, [allRegionsData]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
               <Map className="text-blue-600" />
               Gulf Panorama
               {isLiveMode && <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full uppercase font-bold animate-pulse">Live Feed</span>}
            </h2>
            <p className="text-slate-500">Whole-system surveillance of the Gulf of Thailand Ecosystem</p>
          </div>
          <div className="text-right">
             <div className="text-sm font-bold text-slate-600">Observation Date</div>
             <div className="text-xl font-mono text-slate-900">{currentDate}</div>
          </div>
       </div>

       {/* THE BIG MAP */}
       <div className="h-[500px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner">
          <LarvalDensityMap 
             larvae={[]} // Not used when allRegionsData is passed
             region={GulfRegion.MGT} // Default center
             month={month}
             sst={29} 
             chlorophyll={0.5} 
             salinity={30}
             ph={8.1}
             viabilityScore={0}
             hatchingWindow={{start: new Date(), end: new Date()}}
             allRegionsData={mapDataPayload}
          />
       </div>

       {/* COMPARISON GRID */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.keys(allRegionsData).map(key => {
              const r = key as GulfRegion;
              const data = allRegionsData[r];
              const isHealthy = data.score > 60;
              const isOpen = data.regulation.isOpenSeason;
              const isSelected = r === activeEnvData.region;

              return (
                 <div key={r} className={`p-4 rounded-lg border transition-all duration-300 ${isSelected ? 'ring-2 ring-cyan-500 shadow-lg scale-[1.02]' : ''} ${isHealthy ? 'bg-white border-slate-200 hover:border-blue-300' : 'bg-red-50 border-red-200'} shadow-sm relative overflow-hidden`}>
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                             <h3 className="font-bold text-slate-800 text-sm">{r}</h3>
                             {isSelected && <span className="text-[9px] bg-cyan-100 text-cyan-700 px-1 rounded uppercase font-bold">Manual Control</span>}
                        </div>
                        {isOpen ? 
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded border border-green-200">OPEN</span> : 
                            <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded border border-red-200">CLOSED</span>
                        }
                    </div>
                    
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`p-2 rounded-full ${isHealthy ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                           {isHealthy ? <CheckCircle2 size={20}/> : <AlertTriangle size={20}/>}
                        </div>
                        <div>
                           <div className="text-2xl font-bold text-slate-900">{data.score.toFixed(0)}%</div>
                           <div className="text-xs text-slate-500">Viability Score</div>
                        </div>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600 border-t border-slate-100 pt-2">
                        <div className="flex justify-between">
                            <span>SST:</span>
                            <span className="font-mono font-bold">{data.env.sst.toFixed(1)}°C</span>
                        </div>
                        <div className="flex justify-between items-center bg-indigo-50 p-1 rounded">
                            <span className="text-indigo-700 font-semibold flex items-center gap-1"><CircleDot size={10}/> Egg Density:</span>
                            <span className="font-mono font-bold text-indigo-700">{data.eggDensity} /m²</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Current:</span>
                            <span className="font-mono flex items-center gap-1">
                                {data.env.currentSpeed} m/s <Navigation size={10} style={{transform: `rotate(${data.env.currentDirection}deg)`}}/>
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Chl-a:</span>
                            <span className="font-mono">{data.env.chlorophyll.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    {/* Regulation Warning Overlay */}
                    {!isOpen && (
                        <div className="mt-2 text-[10px] text-red-700 font-bold bg-red-100 p-1.5 rounded flex items-center gap-1">
                            <ShieldCheck size={10} />
                            {data.regulation.closureName}
                        </div>
                    )}
                 </div>
              );
          })}
       </div>

       {/* DOF COMMAND CENTER PANEL */}
       <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-xl mt-8">
          <div className="px-6 py-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
             <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                   <ShieldCheck className="text-yellow-400" />
                   DoF Fishery Management Advisory
                </h3>
                <p className="text-slate-400 text-xs">Real-time Decision Support System (DSS) based on Biological Density & Legal Framework</p>
             </div>
             <div className="flex items-center gap-3">
                 <div className="px-3 py-1 rounded bg-slate-700 text-xs text-slate-300 border border-slate-600">
                    Protocol: <span className="text-white font-mono">BIO-DYN-2024</span>
                 </div>
             </div>
          </div>

          <div className="p-6">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Object.keys(allRegionsData).map(key => {
                   const r = key as GulfRegion;
                   const data = allRegionsData[r];
                   const payloadData = mapDataPayload[r]; 
                   
                   let status = "NORMAL OPERATIONS";
                   let action = payloadData.advisoryAction;
                   let style = "border-slate-700 bg-slate-800/50";
                   let icon = <Anchor size={20} className="text-slate-400"/>;
                   
                   if (payloadData.advisoryLevel === 'CLOSED') {
                       status = "LEGALLY CLOSED";
                       style = "border-slate-600 bg-slate-800 opacity-75";
                       icon = <Gavel size={20} className="text-slate-400"/>;
                   } else if (payloadData.advisoryLevel === 'CRITICAL') {
                       status = "BIO-RISK CRITICAL";
                       style = "border-red-500 bg-red-900/20";
                       icon = <Siren size={20} className="text-red-500 animate-pulse"/>;
                   } else if (payloadData.advisoryLevel === 'WARNING') {
                       status = "BIO-RISK MODERATE";
                       style = "border-amber-500 bg-amber-900/20";
                       icon = <FileWarning size={20} className="text-amber-500"/>;
                   } else {
                       style = "border-green-600 bg-green-900/20";
                       icon = <CheckCircle2 size={20} className="text-green-500"/>;
                   }

                   return (
                       <div key={r} className={`border rounded-lg p-4 flex flex-col justify-between ${style}`}>
                           <div className="flex justify-between items-start mb-2">
                               <span className="text-sm font-bold text-slate-300 uppercase">{r}</span>
                               {icon}
                           </div>
                           
                           <div className="mb-3">
                               <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Recommended Action</div>
                               <div className={`font-black text-sm ${status.includes('BIO') ? 'text-red-400' : status.includes('NORMAL') ? 'text-green-400' : 'text-slate-200'}`}>
                                   {action}
                               </div>
                           </div>

                           <div className="text-xs space-y-1 border-t border-white/10 pt-2">
                               <div className="flex justify-between text-slate-400">
                                   <span>Legal:</span>
                                   <span className={data.regulation.isOpenSeason ? "text-green-400" : "text-red-400"}>
                                       {data.regulation.isOpenSeason ? "OPEN" : "CLOSED"}
                                   </span>
                               </div>
                               <div className="flex justify-between text-slate-400">
                                   <span>Bio-Density:</span>
                                   <span className={data.eggDensity > 100 ? "text-amber-400 font-mono" : "text-slate-300 font-mono"}>
                                       {data.eggDensity}
                                   </span>
                               </div>
                           </div>
                       </div>
                   )
                })}
             </div>
          </div>
       </div>
    </div>
  );
};



import React from 'react';
import { SurvivalStatus, MackerelGrowthProfile } from '../types';
import { AlertTriangle, CheckCircle, AlertCircle, Scaling, Weight, CircleDot, Skull } from 'lucide-react';

interface SurvivalGaugeProps {
  status: SurvivalStatus;
  growthProfile: MackerelGrowthProfile;
  eggDensity?: number; // New prop for egg prediction
}

export const SurvivalGauge: React.FC<SurvivalGaugeProps> = ({ status, growthProfile, eggDensity }) => {
  const isLethal = status.score === 0;

  return (
    <div className={`p-5 rounded-xl border ${status.isOptimal ? 'bg-green-50 border-green-200' : isLethal ? 'bg-red-100 border-red-300' : (status.isSstOptimal || status.isChlOptimal || status.isSalinityOptimal) && !status.message.includes('Critical') ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'} transition-all`}>
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full ${status.isOptimal ? 'bg-green-100 text-green-600' : isLethal ? 'bg-red-600 text-white animate-pulse' : (status.isSstOptimal || status.isChlOptimal || status.isSalinityOptimal) && !status.message.includes('Critical') ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
          {isLethal ? <Skull size={28} /> : status.isOptimal ? <CheckCircle size={28} /> : (status.isSstOptimal || status.isChlOptimal || status.isSalinityOptimal) && !status.message.includes('Critical') ? <AlertCircle size={28} /> : <AlertTriangle size={28} />}
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start">
             <h3 className={`text-lg font-bold ${status.isOptimal ? 'text-green-900' : isLethal ? 'text-red-900' : (status.isSstOptimal || status.isChlOptimal || status.isSalinityOptimal) && !status.message.includes('Critical') ? 'text-yellow-900' : 'text-red-900'}`}>
                Biological Status
             </h3>
             {isLethal && (
                <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-black uppercase tracking-wider">Lethal</span>
             )}
          </div>
          
          <p className={`mt-1 text-sm ${status.isOptimal ? 'text-green-800' : 'text-slate-700'}`}>
            {status.message}
          </p>

          {/* LINKED GROWTH METRICS SECTION - UPDATED LAYOUT */}
          <div className="mt-3 pt-3 border-t border-black/10 grid grid-cols-3 gap-2">
              {/* Size */}
              <div className="bg-white/60 rounded-lg p-2 flex flex-col items-center justify-center text-center shadow-sm border border-black/5">
                 <div className="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-bold mb-1">
                    <Scaling size={12} /> Size
                 </div>
                 <div className="text-sm font-black text-slate-800">{growthProfile.lengthCm} cm</div>
              </div>

              {/* Weight */}
              <div className="bg-white/60 rounded-lg p-2 flex flex-col items-center justify-center text-center shadow-sm border border-black/5">
                 <div className="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-bold mb-1">
                    <Weight size={12} /> Weight
                 </div>
                 <div className="text-sm font-black text-slate-800">{growthProfile.weightGrams} g</div>
              </div>

              {/* Egg Density (New) */}
              {eggDensity !== undefined ? (
                <div className="bg-indigo-50/80 rounded-lg p-2 flex flex-col items-center justify-center text-center shadow-sm border border-indigo-100">
                   <div className="flex items-center gap-1 text-[10px] text-indigo-500 uppercase font-bold mb-1">
                      <CircleDot size={12} /> Egg Density
                   </div>
                   <div className="text-sm font-black text-indigo-900">{eggDensity} <span className="text-[10px] font-normal text-indigo-700">/m²</span></div>
                </div>
              ) : (
                <div className="bg-white/60 rounded-lg p-2 flex flex-col items-center justify-center text-center shadow-sm border border-black/5 opacity-50">
                    <span className="text-[10px]">No Data</span>
                </div>
              )}
          </div>
          
          <div className="mt-3 text-xs flex justify-between items-center">
             <span className="font-medium text-slate-600">Current Stage:</span>
             <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{growthProfile.stage}</span>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
             <span className={`text-xs px-2 py-1 rounded font-medium border ${status.isSstOptimal ? 'bg-green-100 border-green-200 text-green-700' : 'bg-red-100 border-red-200 text-red-700'}`}>
               SST {status.isSstOptimal ? 'OK' : 'RISK'}
             </span>
             <span className={`text-xs px-2 py-1 rounded font-medium border ${status.isChlOptimal ? 'bg-green-100 border-green-200 text-green-700' : 'bg-red-100 border-red-200 text-red-700'}`}>
               Chl-a {status.isChlOptimal ? 'OK' : 'RISK'}
             </span>
             <span className={`text-xs px-2 py-1 rounded font-medium border ${status.isSalinityOptimal ? 'bg-green-100 border-green-200 text-green-700' : 'bg-red-100 border-red-200 text-red-700'}`}>
               Salinity {status.isSalinityOptimal ? 'OK' : 'RISK'}
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};
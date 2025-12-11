import React from 'react';
import { Microscope, Database, ArrowRight, BrainCircuit, Activity, CheckCircle2, FlaskConical, Wind } from 'lucide-react';

export const ScientificMethodology: React.FC = () => {
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-xl overflow-hidden mb-8">
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
         <h3 className="text-lg font-bold text-white flex items-center gap-2">
             <Microscope className="text-cyan-400" />
             Scientific Model Architecture
         </h3>
         <div className="text-xs font-mono text-slate-500">Core Logic Validation</div>
      </div>
      
      <div className="p-6">
         <p className="text-sm text-slate-400 mb-6 max-w-4xl leading-relaxed">
            This system utilizes a multi-stage predictive framework based on <strong>Effective Value Models (hatchR)</strong> and <strong>Machine Learning Classifiers</strong> to track the complete phenology of <em>Rastrelliger brachysoma</em>.
         </p>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* PHASE 1: HATCHING */}
            <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700 hover:border-cyan-500/50 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-cyan-500/20 text-cyan-400 text-xs font-bold px-2 py-1 rounded">PHASE 1</span>
                    <h4 className="font-bold text-slate-200">Hatching Prediction</h4>
                </div>
                
                <div className="space-y-4 text-xs">
                    <div>
                        <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Database size={10}/> Input Parameters</div>
                        <ul className="list-disc list-inside text-slate-300 space-y-1 ml-1">
                            <li>Sea Surface Temp (SST)</li>
                            <li>Diurnal Cycle (Sine Wave)</li>
                        </ul>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><BrainCircuit size={10}/> Algorithm</div>
                         <div className="text-slate-200 bg-slate-900 p-2 rounded font-mono">
                             Effective Value (hatchR)<br/>
                             <span className="text-slate-500">Accumulated Thermal Units</span>
                         </div>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><ArrowRight size={10}/> Output</div>
                         <div className="text-cyan-300 font-bold">Hours to Hatch</div>
                    </div>
                     <div className="pt-2 border-t border-slate-700 text-[10px] text-slate-500 italic">
                        Ref: Boonprakob (1972)
                    </div>
                </div>
            </div>

            {/* PHASE 2: GROWTH */}
            <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700 hover:border-emerald-500/50 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-1 rounded">PHASE 2</span>
                    <h4 className="font-bold text-slate-200">Growth & Recruitment</h4>
                </div>
                
                <div className="space-y-4 text-xs">
                    <div>
                        <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Database size={10}/> Input Parameters</div>
                        <ul className="list-disc list-inside text-slate-300 space-y-1 ml-1">
                            <li>Region (UGT/MGT/LGT)</li>
                            <li>Temperature (SST)</li>
                            <li>Chlorophyll-a</li>
                        </ul>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><BrainCircuit size={10}/> Algorithm</div>
                         <div className="text-slate-200 bg-slate-900 p-2 rounded font-mono">
                             Random Forest Regressor<br/>
                             <span className="text-slate-500">Non-linear Regional Growth</span>
                         </div>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><ArrowRight size={10}/> Output</div>
                         <div className="text-emerald-300 font-bold">Days to Maturity (L50)</div>
                    </div>
                    <div className="pt-2 border-t border-slate-700 text-[10px] text-slate-500 italic">
                        Ref: Koolkalya et al. (2020)
                    </div>
                </div>
            </div>

            {/* PHASE 3: SURVIVAL */}
            <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700 hover:border-indigo-500/50 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-indigo-500/20 text-indigo-400 text-xs font-bold px-2 py-1 rounded">PHASE 3</span>
                    <h4 className="font-bold text-slate-200">Survival Risk</h4>
                </div>
                
                <div className="space-y-4 text-xs">
                    <div>
                        <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Database size={10}/> Input Parameters</div>
                        <ul className="list-disc list-inside text-slate-300 space-y-1 ml-1">
                            <li>Multivariate Env Window</li>
                            <li>Salinity (Lethal Limit)</li>
                            <li>pH (Logistics Limit)</li>
                        </ul>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><BrainCircuit size={10}/> Algorithm</div>
                         <div className="text-slate-200 bg-slate-900 p-2 rounded font-mono">
                             RF Classifier (Binary)<br/>
                             <span className="text-slate-500">Optimal vs Lethal</span>
                         </div>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><ArrowRight size={10}/> Output</div>
                         <div className="text-indigo-300 font-bold">Viability Score (%)</div>
                    </div>
                     <div className="pt-2 border-t border-slate-700 text-[10px] text-slate-500 italic">
                        Ref: Kaewnern (2017)
                    </div>
                </div>
            </div>

            {/* PHASE 4: DRIFT */}
            <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700 hover:border-blue-500/50 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-2 py-1 rounded">PHASE 4</span>
                    <h4 className="font-bold text-slate-200">Drift & Distribution</h4>
                </div>
                
                <div className="space-y-4 text-xs">
                    <div>
                        <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Wind size={10}/> Input Parameters</div>
                        <ul className="list-disc list-inside text-slate-300 space-y-1 ml-1">
                            <li>Monsoon Season (Wind)</li>
                            <li>Current Vector Field</li>
                        </ul>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><BrainCircuit size={10}/> Algorithm</div>
                         <div className="text-slate-200 bg-slate-900 p-2 rounded font-mono">
                             Monte Carlo Simulation<br/>
                             <span className="text-slate-500">Advection-Diffusion Model</span>
                         </div>
                    </div>
                    <div>
                         <div className="font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><ArrowRight size={10}/> Output</div>
                         <div className="text-blue-300 font-bold">Larval Heatmap</div>
                    </div>
                     <div className="pt-2 border-t border-slate-700 text-[10px] text-slate-500 italic">
                        Ref: Oceanographic Drift
                    </div>
                </div>
            </div>

         </div>
      </div>
    </div>
  );
};
import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Legend, AreaChart, Area, ComposedChart } from 'recharts';
import { simulateDevelopmentTrajectory, generateEffectiveValueCurve } from '../utils/biologyModels';
import { GitGraph, Thermometer, TrendingUp, Info } from 'lucide-react';

interface DevelopmentTrajectoryProps {
  currentSst: number;
}

export const DevelopmentTrajectory: React.FC<DevelopmentTrajectoryProps> = ({ currentSst }) => {
  const [activeTab, setActiveTab] = useState<'trajectory' | 'sensitivity'>('trajectory');

  const { trajectoryData, exactHatchHourDynamic, exactHatchHourStatic, avgSst } = useMemo(() => {
    return simulateDevelopmentTrajectory(currentSst);
  }, [currentSst]);

  const sensitivityData = useMemo(() => {
    return generateEffectiveValueCurve();
  }, []);

  const deviation = exactHatchHourStatic - exactHatchHourDynamic;
  const deviationLabel = deviation > 0 ? "Early" : "Late";

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl h-full flex flex-col">
      <div className="mb-4 flex justify-between items-start">
        <div>
           <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <GitGraph className="text-indigo-400" size={20} />
              Advanced Hatching Tracker
           </h3>
           <p className="text-sm text-slate-500">
              Cumulative Effective Value (hatchR) vs Linear Model
           </p>
        </div>
        
        {/* TABS */}
        <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
             <button 
                onClick={() => setActiveTab('trajectory')}
                className={`px-3 py-1 text-xs font-bold rounded transition-colors ${activeTab === 'trajectory' ? 'bg-slate-700 shadow text-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
             >
                Trajectory
             </button>
             <button 
                onClick={() => setActiveTab('sensitivity')}
                className={`px-3 py-1 text-xs font-bold rounded transition-colors ${activeTab === 'sensitivity' ? 'bg-slate-700 shadow text-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
             >
                Sensitivity
             </button>
        </div>
      </div>

      <div className="flex-1 min-h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'trajectory' ? (
             <ComposedChart data={trajectoryData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis 
                  dataKey="hour" 
                  label={{ value: 'Hours Post-Fertilization', position: 'insideBottom', offset: -5, fontSize: 11, fill: '#94a3b8' }}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis 
                  yAxisId="left"
                  label={{ value: 'Development (%)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#818cf8' }}
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  label={{ value: 'Temp (°C)', angle: 90, position: 'insideRight', fontSize: 11, fill: '#f87171' }}
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f1f5f9' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend verticalAlign="top" height={36}/>
                
                <ReferenceLine yAxisId="left" y={100} stroke="#10b981" strokeDasharray="3 3" />
                
                {/* Temperature Sine Wave */}
                <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="temp" 
                    stroke="#fca5a5" 
                    strokeWidth={2}
                    dot={false}
                    name="Diurnal Temp"
                />

                {/* Static Prediction */}
                <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="staticProgress" 
                    stroke="#64748b" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    name="Static Model"
                />

                {/* Dynamic hatchR Prediction */}
                <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="dynamicProgress" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    dot={false}
                    name="hatchR Model"
                />
             </ComposedChart>
          ) : (
             <LineChart data={sensitivityData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis 
                   dataKey="temp" 
                   label={{ value: 'Temperature (°C)', position: 'insideBottom', offset: -5, fontSize: 11, fill: '#94a3b8' }}
                   tick={{ fontSize: 11, fill: '#94a3b8' }}
                   type="number"
                   domain={[24, 34]}
                />
                <YAxis 
                   label={{ value: 'Effective Value (E)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#94a3b8' }}
                   tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f1f5f9' }}
                />
                <Legend verticalAlign="top"/>
                <Line 
                   type="monotone" 
                   dataKey="effectiveValue" 
                   stroke="#3b82f6" 
                   strokeWidth={3}
                   dot={true}
                   name="Effective Value Curve"
                />
                <ReferenceLine x={avgSst} stroke="#ef4444" strokeDasharray="3 3" label={{value: "Current Avg", position: "insideTopRight", fill: "#ef4444", fontSize: 10}}/>
             </LineChart>
          )}
        </ResponsiveContainer>
      </div>
      
      {/* COMPARISON METRICS FOOTER */}
      <div className="mt-4 grid grid-cols-2 gap-4">
         <div className="p-3 bg-indigo-900/20 rounded border border-indigo-500/30">
            <div className="flex items-center gap-2 mb-1">
               <TrendingUp size={14} className="text-indigo-400"/>
               <span className="text-xs font-bold text-indigo-200">Dynamic Prediction (hatchR)</span>
            </div>
            <div className="text-xl font-mono font-bold text-indigo-400 flex items-center gap-2">
               {exactHatchHourDynamic.toFixed(1)}h
            </div>
            <div className="text-[10px] text-indigo-400/70 mt-1">
                Accumulated Thermal Units (ATU)
            </div>
         </div>
         <div className="p-3 bg-slate-800 rounded border border-slate-700 relative overflow-hidden">
             <div className="flex items-center gap-2 mb-1">
                <Thermometer size={14} className="text-slate-500"/>
                <span className="text-xs font-bold text-slate-400">Static Avg Prediction</span>
             </div>
             <div className="text-lg font-mono font-bold text-slate-300 flex items-center gap-2">
                {exactHatchHourStatic.toFixed(1)}h
             </div>
             
             {/* DELTA BADGE */}
             <div className={`absolute bottom-3 right-3 text-xs font-bold px-2 py-0.5 rounded border ${Math.abs(deviation) > 0.1 ? 'bg-amber-900/40 text-amber-500 border-amber-700' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                {Math.abs(deviation) < 0.1 ? "No Diff" : `${Math.abs(deviation).toFixed(1)}h ${deviationLabel}`}
             </div>
         </div>
      </div>
      
      {activeTab === 'sensitivity' && (
          <div className="mt-2 p-2 bg-blue-900/20 text-blue-300 text-[10px] rounded border border-blue-800 flex items-start gap-2">
             <Info size={12} className="shrink-0 mt-0.5"/>
             <span>
                <strong>Figure 2B Replication:</strong> Non-linear response curve demonstrating thermal sensitivity of Short Mackerel embryos.
             </span>
          </div>
      )}
    </div>
  );
};
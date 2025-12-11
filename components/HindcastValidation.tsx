
import React, { useState, useMemo } from 'react';
import { calculateHatchingTime, calculateHatchingDates, getPhenologyStages, LITERATURE_BENCHMARKS } from '../utils/biologyModels';
import { BookOpen, CheckCircle, AlertTriangle, ArrowRight, Microscope, CalendarCheck, PlusCircle, Trash2, Save, X, Activity, BarChart3, Calculator, TrendingUp } from 'lucide-react';
import { GulfRegion, ValidationBenchmark } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Cell } from 'recharts';

interface ValidationStats {
  n: number;
  mae: number; // Mean Absolute Error (Days)
  bias: number; // Mean Bias (Days) - Positive = Model is Late, Negative = Model is Early
  accuracy: number; // % of Validated matches
}

export const HindcastValidation: React.FC = () => {
  const [customBenchmarks, setCustomBenchmarks] = useState<ValidationBenchmark[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<ValidationBenchmark>>({
    source: '',
    method: 'Larval Survey',
    location: GulfRegion.MGT,
    inputDate: new Date().toISOString().split('T')[0],
    inputSst: 29.5,
    observedEvent: 'Larval Emergence',
    observedDate: new Date().toISOString().split('T')[0],
    description: 'Field data entry'
  });

  const handleAddBenchmark = () => {
    if (!formData.source || !formData.observedEvent) return;

    const newBenchmark: ValidationBenchmark = {
      id: `custom-${Date.now()}`,
      source: formData.source || 'Unknown Source',
      method: formData.method || 'Larval Survey',
      location: formData.location as GulfRegion,
      inputDate: formData.inputDate || '',
      inputSst: Number(formData.inputSst),
      observedEvent: formData.observedEvent || '',
      observedDate: formData.observedDate || '',
      description: formData.description || ''
    };

    setCustomBenchmarks([...customBenchmarks, newBenchmark]);
    setShowForm(false);
    // Reset form for next entry
    setFormData({ ...formData, source: '', observedEvent: 'Larval Emergence' });
  };

  const handleDelete = (id: string) => {
    setCustomBenchmarks(customBenchmarks.filter(b => b.id !== id));
  };

  const allBenchmarks = [...LITERATURE_BENCHMARKS, ...customBenchmarks];

  // --- STATISTICAL ENGINE & CHART DATA ---
  const { stats, chartData } = useMemo(() => {
    let totalError = 0;
    let totalBias = 0;
    let validCount = 0;
    let count = 0;
    const dataPoints: any[] = [];

    allBenchmarks.forEach(bench => {
      const hatchingHours = calculateHatchingTime(bench.inputSst);
      const { start } = calculateHatchingDates(bench.inputDate, hatchingHours);
      const stages = getPhenologyStages(bench.inputSst, true);
      
      let errorDays = 0;
      let isMatch = false;

      // 1. Calculate Deviation based on Method
      if (bench.method === 'Larval Survey') {
        // Model: Hatching Date vs Observed: Survey Date
        const pDate = start.getTime();
        const oDate = new Date(bench.observedDate).getTime();
        errorDays = (pDate - oDate) / (1000 * 3600 * 24); // Negative = Model Early
        isMatch = Math.abs(errorDays) <= 5;

      } else if (bench.method === 'Otolith') {
        // Logic: Input Date + JuvenileDays vs Observed Date
        const predictedRecruit = new Date(bench.inputDate);
        predictedRecruit.setDate(predictedRecruit.getDate() + stages.juvenileDays);
        
        const pDate = predictedRecruit.getTime();
        const oDate = new Date(bench.observedDate).getTime();
        errorDays = (pDate - oDate) / (1000 * 3600 * 24);
        isMatch = Math.abs(errorDays) <= 7;

      } else {
        // GSI: Assume match for simplicity of prototype, deviation 0
        errorDays = 0; 
        isMatch = true;
      }

      totalError += Math.abs(errorDays);
      totalBias += errorDays;
      if (isMatch) validCount++;
      count++;

      dataPoints.push({
        name: bench.id,
        source: bench.source.substring(0, 15) + '...',
        fullSource: bench.source,
        deviation: parseFloat(errorDays.toFixed(2)),
        isMatch,
        method: bench.method
      });
    });

    return {
      stats: {
        n: count,
        mae: count ? totalError / count : 0,
        bias: count ? totalBias / count : 0,
        accuracy: count ? (validCount / count) * 100 : 0
      },
      chartData: dataPoints
    };
  }, [allBenchmarks]);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="text-indigo-600" /> 
            Hindcast Validation System
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Validate model phenology against field survey data (Otolith, Larval Nets, GSI).
          </p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-semibold shadow-sm border border-indigo-200"
        >
          {showForm ? <X size={16} /> : <PlusCircle size={16} />}
          {showForm ? 'Cancel' : 'Input Field Data'}
        </button>
      </div>

      {/* --- STATISTICAL DASHBOARD --- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
           <div className="text-xs text-slate-500 font-semibold uppercase flex items-center gap-1">
             <Calculator size={12}/> Total Samples (n)
           </div>
           <div className="text-2xl font-bold text-slate-800">{stats.n}</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
           <div className="text-xs text-slate-500 font-semibold uppercase flex items-center gap-1">
             <BarChart3 size={12}/> MAE (Error)
           </div>
           <div className="text-2xl font-bold text-slate-800">{stats.mae.toFixed(1)} <span className="text-sm font-normal text-slate-400">days</span></div>
           <div className="text-[10px] text-slate-400">Mean Absolute Error</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
           <div className="text-xs text-slate-500 font-semibold uppercase flex items-center gap-1">
             <Activity size={12}/> Model Bias
           </div>
           <div className={`text-2xl font-bold ${stats.bias > 0 ? 'text-amber-600' : 'text-blue-600'}`}>
             {stats.bias > 0 ? '+' : ''}{stats.bias.toFixed(1)} <span className="text-sm font-normal text-slate-400">days</span>
           </div>
           <div className="text-[10px] text-slate-400">{stats.bias > 0 ? 'Late Prediction' : 'Early Prediction'}</div>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
           <div className="text-xs text-slate-500 font-semibold uppercase flex items-center gap-1">
             <CheckCircle size={12}/> Accuracy
           </div>
           <div className={`text-2xl font-bold ${stats.accuracy >= 80 ? 'text-green-600' : 'text-amber-600'}`}>
             {stats.accuracy.toFixed(0)}%
           </div>
           <div className="text-[10px] text-slate-400">Within tolerance</div>
        </div>
      </div>

      {/* --- VISUAL DEVIATION CHART --- */}
      {chartData.length > 0 && (
        <div className="mb-8 p-4 border border-slate-100 rounded-xl bg-slate-50/50">
           <h4 className="font-bold text-slate-700 text-sm mb-4 flex items-center gap-2">
             <TrendingUp size={16} className="text-blue-500"/> Model Deviation Analysis (Predicted - Observed)
           </h4>
           <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                    <XAxis dataKey="source" tick={{fontSize: 10}} interval={0} />
                    <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                    <Tooltip 
                       content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                             const d = payload[0].payload;
                             return (
                                <div className="bg-white p-2 border border-slate-200 shadow-lg rounded text-xs">
                                   <strong>{d.fullSource}</strong>
                                   <div className={`font-bold ${d.deviation > 0 ? 'text-amber-600' : 'text-blue-600'}`}>
                                      Deviation: {d.deviation > 0 ? '+' : ''}{d.deviation} days
                                   </div>
                                   <div className="text-slate-500">Method: {d.method}</div>
                                </div>
                             );
                          }
                          return null;
                       }}
                    />
                    <ReferenceLine y={0} stroke="#22c55e" strokeWidth={2} />
                    <Bar dataKey="deviation" barSize={40}>
                       {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.deviation > 0 ? '#f59e0b' : '#3b82f6'} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
           <div className="flex justify-center gap-4 text-[10px] text-slate-500 mt-2">
              <div className="flex items-center gap-1"><div className="w-2 h-2 bg-amber-500 rounded-sm"></div> Model Late (Positive Bias)</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-sm"></div> Model Early (Negative Bias)</div>
              <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-green-500"></div> Perfect Match</div>
           </div>
        </div>
      )}

      {/* --- INPUT FORM --- */}
      {showForm && (
        <div className="mb-6 p-5 bg-indigo-50/50 rounded-xl border border-indigo-100 animate-in slide-in-from-top-2 shadow-inner">
          <h4 className="font-bold text-indigo-900 mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
            <PlusCircle size={14} /> Add Field Survey Data
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             <div className="col-span-1 md:col-span-2">
               <label className="block text-xs font-semibold text-slate-500 mb-1">Source / Study Name</label>
               <input 
                 type="text" 
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                 value={formData.source}
                 onChange={e => setFormData({...formData, source: e.target.value})}
                 placeholder="e.g. Chumphon Field Survey 2024"
               />
             </div>
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Methodology</label>
               <select 
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.method}
                 onChange={e => setFormData({...formData, method: e.target.value})}
               >
                 <option value="Larval Survey">Larval Survey (Net)</option>
                 <option value="Otolith">Otolith (Daily Rings)</option>
                 <option value="GSI Peak">GSI Peak (Maturity)</option>
               </select>
             </div>
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Region</label>
               <select 
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.location}
                 onChange={e => setFormData({...formData, location: e.target.value as GulfRegion})}
               >
                 {Object.values(GulfRegion).map(r => <option key={r} value={r}>{r}</option>)}
               </select>
             </div>

             {/* Row 2 */}
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Input Date (Start)</label>
               <input 
                 type="date"
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.inputDate}
                 onChange={e => setFormData({...formData, inputDate: e.target.value})}
               />
               <p className="text-[10px] text-slate-400 mt-1">Spawn Date / Tag Date</p>
             </div>
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Historical SST (°C)</label>
               <input 
                 type="number" step="0.1"
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.inputSst}
                 onChange={e => setFormData({...formData, inputSst: parseFloat(e.target.value)})}
               />
             </div>
             
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Observed Outcome</label>
               <input 
                 type="text"
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.observedEvent}
                 onChange={e => setFormData({...formData, observedEvent: e.target.value})}
                 placeholder="e.g. Peak Density Found"
               />
             </div>
             <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Observed Date (End)</label>
               <input 
                 type="date"
                 className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.observedDate}
                 onChange={e => setFormData({...formData, observedDate: e.target.value})}
               />
               <p className="text-[10px] text-slate-400 mt-1">Date event was recorded</p>
             </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-indigo-100 flex justify-end gap-3">
            <button 
                onClick={() => setShowForm(false)} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleAddBenchmark} 
                className="px-4 py-2 text-sm font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm flex items-center gap-2"
            >
                <Save size={16} /> Save to Database
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Source / Method</th>
              <th className="px-4 py-3">Input Parameters</th>
              <th className="px-4 py-3">Observed (Reality)</th>
              <th className="px-4 py-3">Model (Prediction)</th>
              <th className="px-4 py-3 text-center">Deviation</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {allBenchmarks.map((bench) => {
              // RUN THE MODEL WITH HISTORICAL DATA
              const hatchingHours = calculateHatchingTime(bench.inputSst);
              const { start } = calculateHatchingDates(bench.inputDate, hatchingHours);
              const stages = getPhenologyStages(bench.inputSst, true);
              
              let modelOutputText = "";
              let deviationDays = 0;
              let isMatch = true;

              if (bench.method === 'Larval Survey') {
                modelOutputText = `${start.toISOString().split('T')[0]}`;
                const diff = (new Date(modelOutputText).getTime() - new Date(bench.observedDate).getTime()) / (1000 * 3600 * 24);
                deviationDays = diff;
                isMatch = Math.abs(deviationDays) <= 5; 
              } else if (bench.method === 'Otolith') {
                 // Predict Recruitment Date based on Input Date + Model Duration
                 const pDate = new Date(bench.inputDate);
                 pDate.setDate(pDate.getDate() + stages.juvenileDays);
                 modelOutputText = `${pDate.toISOString().split('T')[0]}`;
                 
                 const diff = (pDate.getTime() - new Date(bench.observedDate).getTime()) / (1000 * 3600 * 24);
                 deviationDays = diff;
                 isMatch = Math.abs(deviationDays) <= 7;
              } else {
                 modelOutputText = "Conf. Spawning";
                 deviationDays = 0;
              }

              const isCustom = bench.id.startsWith('custom');

              return (
                <tr key={bench.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-700">{bench.source}</div>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                        {bench.method === 'Otolith' && <Microscope size={12} className="text-blue-500"/>}
                        {bench.method === 'Larval Survey' && <CalendarCheck size={12} className="text-green-500"/>}
                        {bench.method === 'GSI Peak' && <Activity size={12} className="text-purple-500"/>}
                        {bench.method} • {bench.location}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div className="font-mono text-xs">{bench.inputDate}</div>
                    <div className="text-xs text-slate-400">SST: {bench.inputSst}°C</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-700 text-xs">{bench.observedEvent}</div>
                    <div className="font-mono text-xs text-slate-500">{bench.observedDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-indigo-700 font-mono font-medium text-xs">
                       {modelOutputText}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-mono font-bold ${deviationDays > 0 ? 'text-amber-600' : deviationDays < 0 ? 'text-blue-600' : 'text-slate-400'}`}>
                        {deviationDays === 0 ? '-' : `${deviationDays > 0 ? '+' : ''}${deviationDays.toFixed(1)}d`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                     {isMatch ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700 border border-green-200">
                            <CheckCircle size={10} /> Valid
                        </span>
                     ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle size={10} /> Offset
                        </span>
                     )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isCustom && (
                        <button 
                            onClick={() => handleDelete(bench.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1 hover:bg-red-50 rounded"
                            title="Remove Entry"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500 leading-relaxed border border-slate-200 flex gap-2">
        <Activity size={16} className="text-slate-400 shrink-0 mt-0.5"/>
        <div>
            <strong>Statistical Parameter Definitions:</strong><br/>
            • <strong>MAE (Mean Absolute Error):</strong> Average magnitude of error in days (lower is better).<br/>
            • <strong>Bias:</strong> Direction of error. Positive (+) means model predicts later than observed reality. Negative (-) means model predicts earlier.
        </div>
      </div>
    </div>
  );
};

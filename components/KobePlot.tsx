
import React from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea, Cell, Label, LabelList } from 'recharts';
import { getStockStatusHistory } from '../utils/biologyModels';
import { StockStatusPoint } from '../types';
import { TrendingUp, AlertTriangle } from 'lucide-react';

export const KobePlot: React.FC = () => {
  const data = getStockStatusHistory();
  const currentStatus = data[data.length - 1];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload as StockStatusPoint;
      return (
        <div className="bg-white p-3 border border-slate-200 shadow-lg rounded text-xs">
          <div className="font-bold text-slate-800 mb-1">Year {p.year}</div>
          <div>B/Bmsy: <span className="font-mono text-blue-600">{p.b_bmsy}</span></div>
          <div>F/Fmsy: <span className="font-mono text-red-600">{p.f_fmsy}</span></div>
          <div className={`mt-1 font-bold ${p.status === 'Safe' ? 'text-green-600' : 'text-red-600'}`}>
             {p.status}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="mb-4 flex justify-between items-start">
         <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
               <TrendingUp className="text-blue-600" size={20} />
               Stock Status (Kobe Plot)
            </h3>
            <p className="text-sm text-slate-500">
               Fisheries Management Phase Plot (B/Bmsy vs F/Fmsy)
            </p>
         </div>
         <div className={`text-xs px-2 py-1 rounded font-bold border ${currentStatus.status === 'Safe' ? 'bg-green-100 border-green-200 text-green-700' : 'bg-red-100 border-red-200 text-red-700'}`}>
            Status: {currentStatus.status}
         </div>
      </div>

      <div className="h-72 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            {/* QUADRANTS */}
            {/* Green (Safe): B > 1, F < 1 */}
            <ReferenceArea x1={1} x2={2.0} y1={0} y2={1} fill="#dcfce7" fillOpacity={0.4} />
            {/* Red (Danger): B < 1, F > 1 */}
            <ReferenceArea x1={0} x2={1} y1={1} y2={2.0} fill="#fee2e2" fillOpacity={0.4} />
            {/* Yellow (Recovering/Warning): Mixed */}
            <ReferenceArea x1={0} x2={1} y1={0} y2={1} fill="#fef9c3" fillOpacity={0.4} />
            <ReferenceArea x1={1} x2={2.0} y1={1} y2={2.0} fill="#fef9c3" fillOpacity={0.4} />

            <CartesianGrid />
            <XAxis 
                type="number" 
                dataKey="b_bmsy" 
                name="Biomass" 
                domain={[0, 2.0]} 
                label={{ value: 'Biomass (B/Bmsy)', position: 'insideBottom', offset: -10, fontSize: 11 }} 
            />
            <YAxis 
                type="number" 
                dataKey="f_fmsy" 
                name="Fishing Mortality" 
                domain={[0, 2.0]} 
                label={{ value: 'Fishing Mortality (F/Fmsy)', angle: -90, position: 'insideLeft', fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            
            <ReferenceLine x={1} stroke="#94a3b8" strokeDasharray="3 3" />
            <ReferenceLine y={1} stroke="#94a3b8" strokeDasharray="3 3" />

            {/* Trajectory Line - connecting points is tricky in Scatter, so we use Scatter with line? No, Recharts scatter doesn't support lines well. We visualize points. */}
            <Scatter name="Stock History" data={data} line={{ stroke: '#64748b', strokeWidth: 1 }} shape="circle">
                {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === data.length - 1 ? '#2563eb' : '#94a3b8'} />
                ))}
                <LabelList dataKey="year" position="top" fontSize={10} />
            </Scatter>
            
          </ScatterChart>
        </ResponsiveContainer>
        
        {/* Quadrant Labels */}
        <div className="absolute top-4 right-8 text-[10px] font-bold text-amber-600 bg-white/60 px-1">OVERFISHING</div>
        <div className="absolute top-4 left-12 text-[10px] font-bold text-red-600 bg-white/60 px-1">COLLAPSED</div>
        <div className="absolute bottom-12 left-12 text-[10px] font-bold text-amber-600 bg-white/60 px-1">RECOVERING</div>
        <div className="absolute bottom-12 right-8 text-[10px] font-bold text-green-600 bg-white/60 px-1">SUSTAINABLE</div>
      </div>

      <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
         <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <p>
               <strong>Scientific Context:</strong> The Kobe Plot tracks the trajectory of the fishery relative to Maximum Sustainable Yield (MSY).
               Current status indicates the stock is in the <strong>{currentStatus.status}</strong> zone (B/Bmsy {'>'} 1.0, F/Fmsy {'<'} 1.0).
            </p>
         </div>
      </div>
    </div>
  );
};


import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, ReferenceArea, ReferenceLine } from 'recharts';
import { SEASONAL_GROWTH_REFERENCE } from '../utils/biologyModels';
import { MackerelGrowthProfile } from '../types';

interface SeasonalGrowthChartProps {
  currentDateStr: string;
  growthProfile: MackerelGrowthProfile; // New prop for linking
}

export const SeasonalGrowthChart: React.FC<SeasonalGrowthChartProps> = ({ currentDateStr, growthProfile }) => {
  const date = new Date(currentDateStr);
  const currentMonthIdx = date.getMonth() + 1; // 1-12
  
  // Base data for the curve
  const chartData = SEASONAL_GROWTH_REFERENCE;

  // We want to overlay the CALCULATED point on this chart to show deviation or position
  // The X-axis is categorical (Month Name). We need to map current month to X.
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonthName = monthNames[currentMonthIdx - 1];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-800">Seasonal Growth Trajectory</h3>
        <p className="text-sm text-slate-500">
          Comparing real-time projection against scientific baseline (Fig. 89)
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="monthName" 
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              yAxisId="left"
              label={{ value: 'Length (cm)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#3b82f6' }} 
              tick={{ fontSize: 11 }}
              domain={[0, 22]}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              label={{ value: 'Weight (g)', angle: 90, position: 'insideRight', fontSize: 11, fill: '#10b981' }} 
              tick={{ fontSize: 11 }}
            />
            
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />

            {/* Reference Zones */}
            <ReferenceArea x1="Feb" x2="May" strokeOpacity={0.3} fill="#fee2e2" label={{ value: "Spawning", position: "insideTop", fontSize: 10, fill: "#ef4444" }} />
            <ReferenceArea x1="Jun" x2="Sep" strokeOpacity={0.3} fill="#dcfce7" label={{ value: "Rapid Growth", position: "insideTop", fontSize: 10, fill: "#166534" }} />
            
            {/* Catchable Threshold Line */}
            <ReferenceLine y={14} yAxisId="left" stroke="#f59e0b" strokeDasharray="3 3" label={{ value: "Min Market Size (14cm)", fill: "#d97706", fontSize: 10 }} />

            {/* Data Series */}
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="avgLength" 
              stroke="#cbd5e1" 
              fill="url(#colorLength)" 
              strokeWidth={2}
              name="Reference Baseline (cm)"
            />
             <defs>
              <linearGradient id="colorLength" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#cbd5e1" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0}/>
              </linearGradient>
            </defs>

            {/* LIVE DATA POINT */}
            {/* We plot the calculated length at the current month position */}
            <ReferenceDot 
                yAxisId="left"
                x={currentMonthName} 
                y={growthProfile.lengthCm} 
                r={6} 
                fill="#2563eb" 
                stroke="white" 
                strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-sm">
         <div>
            <span className="text-slate-500 block text-xs uppercase font-bold">Live Projection ({currentMonthName})</span>
            <div className="font-mono font-bold text-slate-800 flex items-center gap-2">
                <span className="text-blue-600 text-lg">{growthProfile.lengthCm} cm</span>
                <span className="text-slate-400">|</span> 
                <span>{growthProfile.weightGrams} g</span>
            </div>
         </div>
         <div className="text-right">
            <span className={`px-2 py-1 rounded text-xs font-bold block mb-1 ${
                growthProfile.growthRateStatus === 'Fast' ? 'bg-green-100 text-green-700' :
                growthProfile.growthRateStatus === 'Slow' ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-700'
            }`}>
                {growthProfile.growthRateStatus} Growth
            </span>
            <span className="text-[10px] text-slate-400">Temp Impact</span>
         </div>
      </div>
    </div>
  );
};

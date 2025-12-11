import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, ReferenceLine } from 'recharts';
import { calculateHatchingTime } from '../utils/biologyModels';

interface HatchingChartProps {
  currentTemp: number;
}

export const HatchingChart: React.FC<HatchingChartProps> = ({ currentTemp }) => {
  // Generate data points for the curve
  const data = [];
  for (let t = 24; t <= 32; t += 0.5) {
    data.push({
      temp: t,
      hours: calculateHatchingTime(t)
    });
  }

  const currentHatchingTime = calculateHatchingTime(currentTemp);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-800">Hatching Model (Power Law)</h3>
        <p className="text-sm text-slate-500">Predicted hatching duration based on SST</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="temp" 
              type="number" 
              domain={[24, 32]} 
              label={{ value: 'Temp (°C)', position: 'insideBottom', offset: -5 }} 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} 
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [value.toFixed(2) + ' hours', 'Hatching Time']}
              labelFormatter={(label: number) => label + ' °C'}
            />
            <Line 
              type="monotone" 
              dataKey="hours" 
              stroke="#2563eb" 
              strokeWidth={3} 
              dot={false} 
              activeDot={{ r: 6 }} 
            />
            <ReferenceLine x={currentTemp} stroke="#ef4444" strokeDasharray="3 3" />
            <ReferenceDot x={currentTemp} y={currentHatchingTime} r={6} fill="#ef4444" stroke="white" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex justify-between items-center text-sm">
         <span className="font-medium text-slate-600">Current SST: <span className="text-slate-900">{currentTemp}°C</span></span>
         <span className="font-medium text-slate-600">Est. Hatching: <span className="text-blue-600 font-bold">{currentHatchingTime.toFixed(2)}h</span></span>
      </div>
    </div>
  );
};

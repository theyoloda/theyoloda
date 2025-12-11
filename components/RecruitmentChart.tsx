import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid, ReferenceLine } from 'recharts';
import { PhenologyStages } from '../types';

interface DevelopmentChartProps {
  stages: PhenologyStages;
  useAi: boolean;
  harvestDay: number;
}

export const RecruitmentChart: React.FC<DevelopmentChartProps> = ({ stages, useAi, harvestDay }) => {
  const data = [
    {
      stage: "Juvenile (Fishery)",
      days: stages.juvenileDays,
      description: "Recruitment to Fishery Size (6-8cm)"
    },
    {
      stage: "Sexual Maturity",
      days: stages.maturityDays,
      description: "Spawning Recruitment (~16.2cm)"
    }
  ];

  return (
    <div className={`p-6 rounded-xl border shadow-sm transition-colors ${useAi ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200'}`}>
       <div className="mb-4 flex justify-between items-start">
        <div>
          <h3 className={`text-lg font-bold ${useAi ? 'text-indigo-900' : 'text-slate-800'}`}>
            Development Timeline
          </h3>
          <p className={`text-sm ${useAi ? 'text-indigo-600' : 'text-slate-500'}`}>
            {useAi ? 'AI Adjusted Growth Rates' : 'Biological Baseline'}
          </p>
        </div>
        {useAi && <span className="text-xs bg-indigo-200 text-indigo-800 px-2 py-1 rounded font-bold">AI ACTIVE</span>}
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} stroke={useAi ? "#c7d2fe" : "#e2e8f0"} />
            <XAxis type="number" domain={[0, 'auto']} label={{ value: 'Days Post-Spawning', position: 'insideBottom', offset: -10 }} />
            <YAxis dataKey="stage" type="category" width={110} tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} />
            <Tooltip 
              cursor={{fill: useAi ? '#e0e7ff' : '#f1f5f9'}}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <ReferenceLine x={harvestDay} stroke="#ea580c" strokeDasharray="3 3" label={{ value: "Harvest", fill: "#ea580c", fontSize: 12, position: 'top' }} />
            <Bar dataKey="days" radius={[0, 4, 4, 0]} barSize={32}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#22c55e'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
           <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
           <span>Stage 1: Juvenile (~{stages.juvenileDays} days)</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
           <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
           <span>Stage 2: Maturity (~{stages.maturityDays} days)</span>
        </div>
      </div>
    </div>
  );
};
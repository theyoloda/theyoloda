
import React from 'react';
import { Table, Download, Database, FileSpreadsheet, Code } from 'lucide-react';
import { EnvironmentalData, MackerelGrowthProfile, SurvivalStatus } from '../types';
import { calculateHatchingTime } from '../utils/biologyModels';

interface DataInspectorProps {
  data: EnvironmentalData;
  growthProfile: MackerelGrowthProfile;
  status: SurvivalStatus;
}

export const DataInspector: React.FC<DataInspectorProps> = ({ data, growthProfile, status }) => {
  
  // Prepare the row data based on current state
  const currentRow = {
    date: data.selectedDate,
    region: data.region,
    sst: data.sst,
    chla: data.chlorophyll,
    salinity: data.salinity,
    ph: data.ph,
    current_speed: data.currentSpeed,
    hatch_hours: calculateHatchingTime(data.sst).toFixed(2),
    growth_stage: growthProfile.stage,
    length_cm: growthProfile.lengthCm,
    survival_score: status.score,
    risk_msg: status.message
  };

  const handleDownloadCsv = () => {
    // Generate a CSV string
    const headers = Object.keys(currentRow).join(',');
    const values = Object.values(currentRow).join(',');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + values;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `mackerel_data_${data.selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-xl overflow-hidden mb-12">
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
         <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="text-emerald-500" />
                Data Inspector & Export
            </h3>
            <p className="text-xs text-slate-500 font-mono mt-1">
                Raw Input/Output Verification (Professor View)
            </p>
         </div>
         <button 
            onClick={handleDownloadCsv}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-sm transition-colors shadow-lg shadow-emerald-900/20"
         >
            <Download size={16} /> Download CSV
         </button>
      </div>

      <div className="p-6">
         <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-sm text-left text-slate-400">
                <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                    <tr>
                        <th className="px-4 py-3 border-r border-slate-700">Parameter (Variable)</th>
                        <th className="px-4 py-3 border-r border-slate-700">Current Value</th>
                        <th className="px-4 py-3">Unit / Description</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                    <tr>
                        <td className="px-4 py-2 font-mono text-cyan-400">SST (Sea Surface Temp)</td>
                        <td className="px-4 py-2 text-white font-bold">{data.sst}</td>
                        <td className="px-4 py-2 text-xs">°C (NASA GHRSST)</td>
                    </tr>
                    <tr>
                        <td className="px-4 py-2 font-mono text-emerald-400">Chlorophyll-a</td>
                        <td className="px-4 py-2 text-white font-bold">{data.chlorophyll}</td>
                        <td className="px-4 py-2 text-xs">mg/m³ (Primary Productivity)</td>
                    </tr>
                    <tr>
                        <td className="px-4 py-2 font-mono text-blue-400">Salinity</td>
                        <td className="px-4 py-2 text-white font-bold">{data.salinity}</td>
                        <td className="px-4 py-2 text-xs">ppt (Buoyancy Factor)</td>
                    </tr>
                    <tr>
                        <td className="px-4 py-2 font-mono text-purple-400">pH</td>
                        <td className="px-4 py-2 text-white font-bold">{data.ph}</td>
                        <td className="px-4 py-2 text-xs">Acidity (Logistics Check)</td>
                    </tr>
                    <tr className="bg-slate-800/30">
                        <td className="px-4 py-2 font-mono text-yellow-400">Output: Hatch Time</td>
                        <td className="px-4 py-2 text-white font-bold">{calculateHatchingTime(data.sst).toFixed(2)}</td>
                        <td className="px-4 py-2 text-xs">Hours (Power Law Model)</td>
                    </tr>
                    <tr className="bg-slate-800/30">
                        <td className="px-4 py-2 font-mono text-yellow-400">Output: L50 Maturity</td>
                        <td className="px-4 py-2 text-white font-bold">{growthProfile.lengthCm}</td>
                        <td className="px-4 py-2 text-xs">cm (VBGF Model)</td>
                    </tr>
                </tbody>
            </table>
         </div>

         <div className="mt-4 p-4 bg-slate-950 rounded border border-slate-800 font-mono text-xs text-slate-500">
             <div className="flex items-center gap-2 mb-2 text-slate-300 font-bold">
                <Code size={14} /> Model Configuration (Constants)
             </div>
             <div>
                // VBGF Growth Parameters (Tropical Mackerel)<br/>
                const L_inf = 21.5; // cm<br/>
                const K = 3.2; // Growth Coefficient<br/>
                <br/>
                // Hatching Equation (Power Law)<br/>
                const a = 51.85;<br/>
                const b = -0.2756;<br/>
                return a * Math.pow(temp, b);
             </div>
         </div>
      </div>
    </div>
  );
};

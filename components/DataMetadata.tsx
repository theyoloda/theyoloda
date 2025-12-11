import React from 'react';
import { Database, Satellite, Wifi, CheckCircle2, AlertCircle, BookOpen, ExternalLink, Link as LinkIcon, ShieldCheck } from 'lucide-react';
import { EnvironmentalData } from '../types';

interface DataMetadataProps {
  data: EnvironmentalData;
  isLiveMode: boolean;
}

export const DataMetadata: React.FC<DataMetadataProps> = ({ data, isLiveMode }) => {
  const meta = [
    {
      param: 'Sea Surface Temp (SST)',
      value: `${data.sst}°C`,
      source: 'NASA GIBS (GHRSST L4)',
      sensor: 'MODIS / VIIRS Fusion',
      updateFreq: 'Daily',
      accuracy: 'High (0.01°C)',
      status: 'Live',
      link: 'https://podaac.jpl.nasa.gov/'
    },
    {
      param: 'Chlorophyll-a',
      value: `${data.chlorophyll} mg/m³`,
      source: 'NASA GIBS (Ocean Color)',
      sensor: 'MODIS-Aqua L3m',
      updateFreq: 'Daily/3-Day',
      accuracy: '±30%',
      status: 'Delayed',
      link: 'https://worldview.earthdata.nasa.gov/'
    },
    {
      param: 'Salinity & pH',
      value: `${data.salinity} ppt / ${data.ph.toFixed(2)}`,
      source: 'Thai Hydro-Informatics',
      sensor: 'Ocean Data Buoys / Stations',
      updateFreq: 'Real-time (15 min)',
      accuracy: 'High (Calibrated)',
      status: isLiveMode ? 'Live Stream' : 'Archive',
      link: 'https://api.thaiwater.net/'
    },
    {
      param: 'Currents & Wind',
      value: `${data.currentSpeed} m/s`,
      source: 'Open-Meteo',
      sensor: 'GKV/GFS Models',
      updateFreq: 'Real-time (API)',
      accuracy: 'High',
      status: 'Live',
      link: 'https://open-meteo.com/'
    },
    {
      param: 'Conservation Zones',
      value: `DMCR Layers`,
      source: 'DMCR Marine Map',
      sensor: 'GIS Database',
      updateFreq: 'Annual',
      accuracy: 'High',
      status: 'Static',
      link: 'https://marinemap.dmcr.go.th/'
    }
  ];

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-sm mt-8 overflow-hidden">
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Database className="text-cyan-500" size={20} />
            Data Source Integration
          </h3>
          <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
            Fused data from <span className="font-bold text-blue-400 flex items-center gap-1">NASA GIBS</span> and <span className="font-bold text-cyan-400 flex items-center gap-1">Thai Hydro-Informatics</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
            {isLiveMode ? (
                <span className="flex items-center gap-2 px-3 py-1 bg-red-900/50 text-red-300 rounded-full text-xs font-bold border border-red-800">
                    <Wifi size={14} className="animate-pulse" /> Live Telemetry
                </span>
            ) : (
                <span className="flex items-center gap-2 px-3 py-1 bg-green-900/50 text-green-300 rounded-full text-xs font-bold border border-green-800">
                    <Satellite size={14} /> Satellite Archive
                </span>
            )}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950 border-b border-slate-800">
            <tr>
              <th className="px-6 py-3">Parameter</th>
              <th className="px-6 py-3">Value</th>
              <th className="px-6 py-3">Source / API</th>
              <th className="px-6 py-3">Link</th>
              <th className="px-6 py-3">Latency</th>
              <th className="px-6 py-3">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {meta.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-200">{item.param}</td>
                <td className="px-6 py-4 font-mono text-cyan-400 font-bold">{item.value}</td>
                <td className="px-6 py-4 text-slate-400">
                    {item.source}
                    <div className="text-[10px] text-slate-500">{item.sensor}</div>
                </td>
                <td className="px-6 py-4">
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-400 hover:text-blue-300 hover:underline text-xs">
                        <LinkIcon size={12}/> Access
                    </a>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${item.status === 'Live' || item.status === 'Live Stream' ? 'bg-green-900/40 text-green-400 border border-green-800' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}>
                     {item.updateFreq}
                  </span>
                </td>
                <td className="px-6 py-4">
                   <div className="flex items-center gap-2 text-xs">
                     {item.accuracy === 'High' || item.accuracy.includes('High') ? <CheckCircle2 size={14} className="text-green-500"/> : <AlertCircle size={14} className="text-amber-500"/>}
                     {item.accuracy}
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
          <span>* Aggregated via National Data Warehouse (Hydro-Informatics).</span>
          <span>Last Sync: {new Date().toLocaleTimeString()}</span>
      </div>
    </div>
  );
};
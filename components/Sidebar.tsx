import React, { useState } from 'react';
import { EnvironmentalData, GulfRegion, ViewMode } from '../types';
import { fetchMarineData } from '../services/openDataService';
import { Settings, Thermometer, Droplet, Map, Calendar, BrainCircuit, Waves, Anchor, CloudLightning, Loader2, Info, Activity, FlaskConical, Satellite, LayoutDashboard, Globe2 } from 'lucide-react';

interface SidebarProps {
  data: EnvironmentalData;
  onChange: (newData: EnvironmentalData) => void;
  useAi: boolean;
  onToggleAi: (val: boolean) => void;
  isLiveMode: boolean;
  onToggleLive: (val: boolean) => void;
  viewMode: ViewMode;
  onToggleView: (mode: ViewMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ data, onChange, useAi, onToggleAi, isLiveMode, onToggleLive, viewMode, onToggleView }) => {
  const [loading, setLoading] = useState(false);
  const [fetchNote, setFetchNote] = useState<string | null>(null);

  const handleChange = (field: keyof EnvironmentalData, value: any) => {
    onChange({ ...data, [field]: value });
    setFetchNote(null); // Clear note on manual change
  };

  const handleFetchData = async () => {
    setLoading(true);
    setFetchNote(null);
    try {
      const result = await fetchMarineData(data.region, data.selectedDate);
      
      onChange({
        ...data,
        sst: result.sst,
        salinity: result.salinity,
        chlorophyll: result.chlorophyll,
        ph: result.ph,
        currentSpeed: result.currentSpeed,
        currentDirection: result.currentDirection
      });

      if (result.note) {
        setFetchNote(result.note);
      }

    } catch (e) {
      console.error(e);
      setFetchNote("Connection failed. Using offline model.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="w-full md:w-80 bg-slate-900/80 backdrop-blur-md border-r border-slate-700 p-6 flex flex-col gap-6 h-auto md:h-screen sticky top-0 overflow-y-auto text-slate-100 z-50">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-cyan-500 rounded-lg text-white shadow-lg shadow-cyan-500/30">
          <Settings size={24} />
        </div>
        <h1 className="text-xl font-bold leading-tight tracking-wide">Mackerel Phenology<br/><span className="text-cyan-400">Command Center</span></h1>
      </div>

      <div className="space-y-6">
        
        {/* VIEW MODE TOGGLE */}
        <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
            <button 
                onClick={() => onToggleView('DASHBOARD')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${viewMode === 'DASHBOARD' ? 'bg-slate-700 text-cyan-400 shadow-sm border border-slate-600' : 'text-slate-400 hover:text-slate-200'}`}
            >
                <LayoutDashboard size={16} /> Zone
            </button>
            <button 
                onClick={() => onToggleView('PANORAMA')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${viewMode === 'PANORAMA' ? 'bg-slate-700 text-cyan-400 shadow-sm border border-slate-600' : 'text-slate-400 hover:text-slate-200'}`}
            >
                <Globe2 size={16} /> Panorama
            </button>
        </div>

        <div className="h-px bg-slate-700"></div>

        {/* Toggle Controls Group */}
        <div className="space-y-3">
            {/* AI Toggle */}
            <div className="p-4 bg-indigo-900/30 rounded-lg border border-indigo-500/30 transition-colors">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  <BrainCircuit className={useAi ? "text-indigo-400" : "text-slate-500"} size={20} />
                  <span className={`text-sm font-semibold ${useAi ? "text-indigo-200" : "text-slate-400"}`}>
                    AI Predictions
                  </span>
                </div>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={useAi} 
                    onChange={(e) => onToggleAi(e.target.checked)} 
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
                </div>
              </label>
            </div>

            {/* Live Sensor Toggle */}
            <div className={`p-4 rounded-lg border transition-colors ${isLiveMode ? 'bg-red-900/20 border-red-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  <Activity className={isLiveMode ? "text-red-500 animate-pulse" : "text-slate-500"} size={20} />
                  <span className={`text-sm font-semibold ${isLiveMode ? "text-red-200" : "text-slate-400"}`}>
                    Live Sensor Feed
                  </span>
                </div>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={isLiveMode} 
                    onChange={(e) => onToggleLive(e.target.checked)} 
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-900 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                </div>
              </label>
              {isLiveMode && <div className="mt-2 text-[10px] text-red-400 font-medium flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  Telemetry Stream Active...
               </div>}
            </div>
        </div>

        <div className="h-px bg-slate-700"></div>

        {/* Region & Date */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-400">
              <Map size={16} /> Target Region
            </label>
            <select 
              className="w-full p-2.5 bg-slate-800 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 outline-none text-sm text-slate-200"
              value={data.region}
              onChange={(e) => handleChange('region', e.target.value as GulfRegion)}
              disabled={viewMode === 'PANORAMA'} 
            >
              {Object.values(GulfRegion).map((region) => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-400">
              <Calendar size={16} /> Observation Date
            </label>
            <input 
              type="date"
              className="w-full p-2.5 bg-slate-800 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 outline-none text-sm font-sans text-slate-200"
              value={data.selectedDate}
              onChange={(e) => handleChange('selectedDate', e.target.value)}
            />
          </div>

          {viewMode === 'DASHBOARD' && (
            <button 
                onClick={handleFetchData}
                disabled={loading || isLiveMode}
                className={`w-full py-2.5 rounded-md text-sm font-semibold shadow-lg transition-all flex items-center justify-center gap-2 ${isLiveMode ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-500/20'}`}
            >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Satellite size={16} />}
                {loading ? "Syncing..." : isLiveMode ? "Live Feed Active" : "Fetch Satellite Data"}
            </button>
          )}
          
          {fetchNote && viewMode === 'DASHBOARD' && (
            <div className="p-2 bg-emerald-900/30 border border-emerald-500/30 rounded text-[10px] text-emerald-400 flex items-start gap-1">
               <Info size={12} className="shrink-0 mt-0.5" />
               <span>{fetchNote}</span>
            </div>
          )}
        </div>

        {viewMode === 'DASHBOARD' && (
          <>
            <div className="h-px bg-slate-700"></div>

            {/* Environmental Sliders */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <label className="flex items-center gap-2 font-semibold text-slate-400">
                    <Thermometer size={16} /> SST
                  </label>
                  <span className={data.sst > 30.25 ? 'text-red-400 font-bold' : 'text-slate-200 font-bold'}>
                    {data.sst}°C
                    {isLiveMode && <span className="ml-1 text-[10px] text-red-500 font-normal">LIVE</span>}
                  </span>
                </div>
                <input 
                  type="range" min="26" max="35" step="0.1"
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  value={data.sst}
                  onChange={(e) => handleChange('sst', parseFloat(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <label className="flex items-center gap-2 font-semibold text-slate-400">
                    <Droplet size={16} /> Chl-a (MODIS)
                  </label>
                  <span className="text-slate-200 font-bold">{data.chlorophyll}</span>
                </div>
                <input 
                  type="range" min="0" max="8.0" step="0.1"
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  value={data.chlorophyll}
                  onChange={(e) => handleChange('chlorophyll', parseFloat(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <label className="flex items-center gap-2 font-semibold text-slate-400">
                    <Waves size={16} /> Salinity
                  </label>
                  <span className={data.salinity < 25 ? 'text-red-400 font-bold' : 'text-slate-200 font-bold'}>{data.salinity} ppt</span>
                </div>
                <input 
                  type="range" min="20.0" max="35.0" step="0.1"
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  value={data.salinity}
                  onChange={(e) => handleChange('salinity', parseFloat(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <label className="flex items-center gap-2 font-semibold text-slate-400">
                    <FlaskConical size={16} /> pH Value
                  </label>
                  <span className={(data.ph < 7.8 || data.ph > 8.4) ? 'text-red-400 font-bold' : 'text-slate-200 font-bold'}>
                    {data.ph.toFixed(2)}
                    {isLiveMode && <span className="ml-1 text-[10px] text-red-500 font-normal">LIVE</span>}
                  </span>
                </div>
                <input 
                  type="range" min="7.0" max="9.0" step="0.1"
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  value={data.ph}
                  onChange={(e) => handleChange('ph', parseFloat(e.target.value))}
                />
              </div>
            </div>
          </>
        )}

        <div className="h-px bg-slate-700"></div>

        {/* Harvest Intent */}
        <div className="space-y-2">
           <label className="flex items-center gap-2 text-sm font-semibold text-slate-400">
             <Anchor size={16} /> Target Harvest (Day)
           </label>
           <div className="flex items-center gap-3">
             <input 
               type="number" min="30" max="200"
               className="w-20 p-2 bg-slate-800 border border-slate-600 rounded text-center text-sm font-bold text-white focus:ring-2 focus:ring-cyan-500 outline-none"
               value={data.harvestDay}
               onChange={(e) => handleChange('harvestDay', parseInt(e.target.value))}
             />
             <span className="text-xs text-slate-500">Days post-spawn</span>
           </div>
        </div>

      </div>
    </aside>
  );
};
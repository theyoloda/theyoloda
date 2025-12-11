import React from 'react';
import { EnvironmentalData, MackerelGrowthProfile } from '../types';
import { getRegulatoryStatus } from '../utils/biologyModels';
import { Scale, Calendar, AlertOctagon, CheckCircle2, Ban, Fish, BadgeDollarSign, AlertTriangle, Activity, BookOpen, ExternalLink, Ruler, FileCheck } from 'lucide-react';

interface HarvestAdvisorProps {
  data: EnvironmentalData;
  growthProfile: MackerelGrowthProfile; // Received from App.tsx
}

export const HarvestAdvisor: React.FC<HarvestAdvisorProps> = ({ data, growthProfile }) => {
  const regulation = getRegulatoryStatus(data.region, data.selectedDate);

  // Calculate percentage of full maturity (6 months / 180 days target)
  const maturityPercent = Math.min(100, (data.harvestDay / 180) * 100);
  
  // --- DECISION LOGIC ENGINE ---
  // Priority: 1. Regulation (Illegal?) -> 2. Size (Too Small?) -> 3. Quality (Premium?)
  
  let mainAction = "UNKNOWN";
  let mainColor = "bg-slate-800 border-slate-700 text-slate-200";
  let mainIcon = <Fish className="text-slate-500" size={40} />;
  let subText = "";

  if (!regulation.isOpenSeason) {
    // CASE 1: ILLEGAL (Closed Season)
    mainAction = "DO NOT CATCH";
    mainColor = "bg-red-900/30 border-red-800 text-red-200";
    mainIcon = <Ban className="text-red-500" size={48} />;
    subText = `Area Closed: ${regulation.closureName}`;
  
  } else if (growthProfile.actionRecommendation === 'PROHIBITED') {
    // CASE 2: PROHIBITED (Size < 15cm)
    mainAction = "PROHIBITED: JUVENILE";
    mainColor = "bg-red-900/30 border-red-800 text-red-200";
    mainIcon = <Ban className="text-red-500" size={48} />;
    subText = "Illegal Size (< 15cm). Juvenile Conservation.";

  } else if (growthProfile.actionRecommendation === 'WAIT') {
    // CASE 3: TOO SMALL (Pre-Reproductive < 16.2cm)
    mainAction = "WAIT / RELEASE";
    mainColor = "bg-orange-900/30 border-orange-800 text-orange-200";
    mainIcon = <AlertOctagon className="text-orange-500" size={48} />;
    subText = "Undersized (< 16.2cm). Has not reached L50 maturity.";
  
  } else if (growthProfile.actionRecommendation === 'HARVEST_PREMIUM') {
    // CASE 4: PREMIUM (Mae Klong Style > 18cm)
    mainAction = "RECOMMENDED: PREMIUM";
    mainColor = "bg-indigo-900/30 border-indigo-700 text-indigo-200";
    mainIcon = <BadgeDollarSign className="text-indigo-400" size={48} />;
    subText = "Fully Mature (> 18cm). High Market Value.";

  } else {
    // CASE 5: STANDARD (16.2 - 18cm)
    mainAction = "CATCHABLE";
    mainColor = "bg-green-900/30 border-green-700 text-green-200";
    mainIcon = <CheckCircle2 className="text-green-500" size={48} />;
    subText = "Standard Market Size (> 16.2cm). Open Season.";
  }

  const getFormatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-xl overflow-hidden animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="bg-slate-950 text-white px-6 py-4 flex justify-between items-center border-b border-slate-800">
        <div>
           <h3 className="text-xl font-bold flex items-center gap-2">
             <Scale className="text-yellow-400" /> 
             Decision Support System (DSS)
           </h3>
           <p className="text-slate-400 text-xs mt-1">
             Scientific Maturity Compliance (L50 & Lm Standards)
           </p>
        </div>
        <div className="text-right">
           <div className="text-2xl font-bold font-mono text-cyan-400">{getFormatDate(data.selectedDate)}</div>
           <div className="text-xs text-slate-500 uppercase tracking-wider">{data.region}</div>
        </div>
      </div>

      <div className="p-6">
        {/* BIG STATUS CARD */}
        <div className={`flex flex-col md:flex-row items-center gap-6 p-6 rounded-xl border mb-8 shadow-lg ${mainColor}`}>
          <div className="p-4 bg-slate-950/50 backdrop-blur rounded-full shadow-inner shrink-0 border border-white/10">
            {mainIcon}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="text-3xl font-black tracking-tight uppercase mb-2 text-white">{mainAction}</h4>
            <p className="font-semibold text-lg opacity-90">
              {subText}
            </p>
            {regulation.isOpenSeason && (
               <div className="mt-2 text-sm opacity-75 font-mono">
                 Current Size: {growthProfile.lengthCm}cm | Age: {growthProfile.ageMonths} mo | W: {growthProfile.weightGrams}g
               </div>
            )}
          </div>
        </div>

        {/* --- SCIENTIFIC RESEARCH SECTION --- */}
        <div className="mb-8 bg-slate-800/50 border border-slate-700 rounded-lg p-5">
           <h4 className="font-bold text-slate-200 flex items-center gap-2 mb-4">
              <BookOpen className="text-indigo-400" size={20}/> 
              Scientific Catchability Analysis
           </h4>
           
           {/* Visual Ruler */}
           <div className="mb-6">
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1 px-1">
                 <span className="text-red-400">Prohibited (&lt;15cm)</span>
                 <span className="text-orange-400">Risk (&lt;16.2cm)</span>
                 <span className="text-green-500">Catchable (&gt;16.2cm)</span>
                 <span className="text-indigo-400">Premium (&gt;18cm)</span>
              </div>
              <div className="h-4 bg-slate-700 rounded-full relative overflow-hidden">
                 {/* ZONES */}
                 <div className="absolute left-0 w-[60%] h-full bg-red-900/50 border-r border-slate-900" title="Juvenile < 15cm"></div>
                 <div className="absolute left-[60%] w-[5%] h-full bg-orange-900/50 border-r border-slate-900" title="Recruit 15-16.2cm"></div>
                 <div className="absolute left-[65%] w-[10%] h-full bg-green-900/50 border-r border-slate-900" title="Market 16.2-18cm"></div>
                 <div className="absolute left-[75%] right-0 h-full bg-indigo-900/50" title="Premium > 18cm"></div>
                 
                 {/* Marker (assuming 25cm max scale) */}
                 <div 
                    className="absolute top-0 bottom-0 w-1 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] transition-all duration-500 z-10"
                    style={{ left: `${(growthProfile.lengthCm / 25) * 100}%` }}
                 ></div>
              </div>
              <div className="flex justify-between mt-1 text-[10px] font-mono text-slate-500">
                 <span>0cm</span>
                 <span className="pl-4">15cm (Active)</span>
                 <span>16.2cm (L50)</span>
                 <span>18.3cm (Lm)</span>
                 <span>25cm</span>
              </div>
           </div>

           {/* Citation Text */}
           <div className="flex items-start gap-3 bg-slate-900 p-3 rounded border border-slate-700 shadow-sm">
              <Ruler className="text-slate-500 mt-0.5 shrink-0" size={16} />
              <div className="text-sm">
                 <div className="font-bold text-slate-300">Current Status Assessment:</div>
                 <div className="text-slate-400 mb-1">{growthProfile.description}</div>
                 <div className="text-xs text-indigo-400 font-medium flex items-center gap-1">
                    <ExternalLink size={10} /> {growthProfile.researchCitation}
                 </div>
              </div>
           </div>

           {/* Reference Table (Compact) */}
           <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-2 bg-slate-900 rounded border border-slate-700">
                 <div className="font-bold text-slate-300">NRCT / SEAFDEC [1][3]</div>
                 <div className="text-slate-500 mt-1">L50 Maturity: <span className="font-mono text-slate-200">16.2 cm</span></div>
                 <div className="text-green-500 font-semibold">Allowed: &gt; 16 cm</div>
              </div>
              <div className="p-2 bg-slate-900 rounded border border-slate-700">
                 <div className="font-bold text-slate-300">CABI / Pattani [2]</div>
                 <div className="text-slate-500 mt-1">Lm Male: <span className="font-mono text-slate-200">18.3 cm</span></div>
                 <div className="text-indigo-400 font-semibold">Premium: &gt; 18 cm</div>
              </div>
              <div className="p-2 bg-slate-900 rounded border border-slate-700">
                 <div className="font-bold text-slate-300">Prachuap Consrv. [5]</div>
                 <div className="text-slate-500 mt-1">Juvenile Limit: <span className="font-mono text-slate-200">15.0 cm</span></div>
                 <div className="text-red-400 font-semibold">Banned: &lt; 15 cm</div>
              </div>
           </div>
        </div>

        {/* DETAILS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-700">
          
          {/* LEFT: REGULATION & SPAWNING */}
          <div className="md:pr-4">
            <h4 className="font-bold text-slate-200 flex items-center gap-2 mb-4">
               <Calendar className="text-cyan-500" size={20}/> 
               1. Regulatory & Spawning Status
            </h4>
            
            <div className={`p-4 rounded-lg border-l-4 mb-4 ${regulation.isOpenSeason ? 'bg-green-900/20 border-green-500' : 'bg-red-900/20 border-red-500'}`}>
                <div className="flex justify-between font-bold text-sm mb-1">
                    <span className="uppercase text-slate-500">Legal Status</span>
                    <span className={regulation.isOpenSeason ? 'text-green-400' : 'text-red-400'}>
                        {regulation.isOpenSeason ? 'OPEN' : 'CLOSED'}
                    </span>
                </div>
                <div className="text-lg font-bold text-slate-200 mb-2">
                    {regulation.closureName || "Standard Season"}
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                    {regulation.message}
                </p>
            </div>

            {/* Spawning Intensity Widget */}
            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                       <Activity size={12}/> Spawning Intensity
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-300">{regulation.spawningIntensity}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden mb-3">
                    <div 
                        className={`h-full transition-all duration-500 ${regulation.spawningIntensity > 70 ? 'bg-red-500' : regulation.spawningIntensity > 40 ? 'bg-yellow-500' : 'bg-green-500'}`}
                        style={{ width: `${regulation.spawningIntensity}%` }}
                    ></div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-700 pt-2 mt-2">
                    <strong>Ecological Reasoning:</strong> {regulation.managementRationale}
                </div>
            </div>
          </div>

          {/* RIGHT: BIOLOGY & GROWTH */}
          <div className="pt-6 md:pt-0 md:pl-8">
            <h4 className="font-bold text-slate-200 flex items-center gap-2 mb-4">
               <Fish className="text-cyan-500" size={20}/> 
               2. Biological Viability
            </h4>

            {/* Growth Meter */}
            <div className="mb-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1 font-bold uppercase">
                    <span>Juvenile</span>
                    <span>Market</span>
                    <span>Breeder</span>
                </div>
                <div className="h-3 bg-slate-700 rounded-full overflow-hidden relative">
                    <div className="absolute top-0 bottom-0 left-[50%] w-0.5 bg-slate-900 z-10"></div>
                    <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-slate-900 z-10"></div>
                    
                    <div 
                        className={`h-full transition-all duration-500 ${
                            growthProfile.actionRecommendation === 'PROHIBITED' ? 'bg-red-500' :
                            growthProfile.actionRecommendation === 'WAIT' ? 'bg-orange-500' : 
                            growthProfile.actionRecommendation === 'HARVEST_PREMIUM' ? 'bg-indigo-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${maturityPercent}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <div className="text-[10px] text-slate-500 uppercase">Avg Size</div>
                        <div className="text-lg font-bold text-slate-200">{growthProfile.lengthCm} cm</div>
                    </div>
                    <div>
                        <div className="text-[10px] text-slate-500 uppercase">Classification</div>
                        <div className="text-sm font-bold text-cyan-400 truncate px-1">{growthProfile.stage}</div>
                    </div>
                </div>
            </div>
            
            {growthProfile.actionRecommendation === 'HARVEST_PREMIUM' && (
                <div className="mt-3 text-xs bg-indigo-900/40 text-indigo-300 p-2 rounded border border-indigo-800 flex gap-2 items-center">
                    <BadgeDollarSign size={14} />
                    <strong>Tip:</strong> This is the "Mae Klong" Fatty Season!
                </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
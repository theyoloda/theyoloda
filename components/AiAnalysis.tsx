import React, { useState } from 'react';
import { EnvironmentalData, SurvivalStatus, PhenologyStages } from '../types';
import { generateAiAnalysis } from '../services/geminiService';
import { Sparkles, Loader2, FileText } from 'lucide-react';

interface AiAnalysisProps {
  data: EnvironmentalData;
  status: SurvivalStatus;
  stages: PhenologyStages;
}

export const AiAnalysis: React.FC<AiAnalysisProps> = ({ data, status, stages }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateAiAnalysis(data, status, stages);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-xl shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <Sparkles className="text-yellow-400" />
        <h3 className="text-xl font-bold">AI Phenology Assistant</h3>
      </div>
      
      <p className="text-indigo-200 text-sm mb-6">
        Generate a scientific assessment of the current biological parameters using the Gemini 2.5 Flash model. 
        This considers hatching rates, recruitment windows, and survival thresholds.
      </p>

      {!analysis && !loading && (
        <button 
          onClick={handleGenerate}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles size={18} /> Generate Analysis
        </button>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-8 text-indigo-300">
          <Loader2 className="animate-spin mb-2" size={32} />
          <span className="text-sm">Consulting biological models...</span>
        </div>
      )}

      {analysis && (
        <div className="bg-white/10 p-4 rounded-lg border border-white/10 animate-in fade-in duration-500">
           <div className="flex items-start gap-3">
             <FileText className="text-indigo-300 mt-1 shrink-0" size={20} />
             <div className="prose prose-invert prose-sm max-w-none">
               <p className="whitespace-pre-wrap leading-relaxed">{analysis}</p>
             </div>
           </div>
           <button 
            onClick={() => setAnalysis(null)}
            className="mt-4 text-xs text-indigo-300 hover:text-white underline"
          >
            Clear and regenerate
          </button>
        </div>
      )}
    </div>
  );
};
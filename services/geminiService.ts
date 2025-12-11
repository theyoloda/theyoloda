import { GoogleGenAI } from "@google/genai";
import { EnvironmentalData, SurvivalStatus, PhenologyStages } from "../types";
import { calculateHatchingTime } from "../utils/biologyModels";

export const generateAiAnalysis = async (
  data: EnvironmentalData, 
  status: SurvivalStatus,
  stages: PhenologyStages
): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        return "API Key is missing. Please configure the environment.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const hatchingTime = calculateHatchingTime(data.sst).toFixed(2);
    const dateObj = new Date(data.selectedDate);
    const monthName = dateObj.toLocaleString('default', { month: 'long' });

    const prompt = `
      You are an expert Quantitative Fisheries Scientist specializing in Short Mackerel (Rastrelliger brachysoma).
      Analyze the following phenology dashboard state:
      
      **Environmental Conditions:**
      - Region: ${data.region}
      - Date: ${data.selectedDate} (${monthName})
      - SST: ${data.sst}°C
      - Salinity: ${data.salinity} ppt
      - Chlorophyll-a: ${data.chlorophyll} mg/m³
      
      **Biological Model Outputs:**
      - Hatching Time: ${hatchingTime} hours (Power Law Model)
      - Stage 1 (Juvenile Recruitment): ${stages.juvenileDays} days
      - Stage 2 (Sexual Maturity): ${stages.maturityDays} days
      - Survival Status: ${status.message}
      - Planned Harvest: Day ${data.harvestDay}
      
      **Assessment Task (Scientific & Concise):**
      1. **Sustainability Check:** Compare Planned Harvest (Day ${data.harvestDay}) vs Maturity (Day ${stages.maturityDays}). Are we catching immature fish?
      2. **Survival Risk:** Specifically analyze Salinity (${data.salinity} ppt). <25 ppt = Sinking Risk. 25-28 ppt = Low Buoyancy.
      3. **Management Advice:** Given the region (${data.region}) and season (${monthName}), is this a critical spawning period? 
      
      Provide a 3-bullet executive summary for the Department of Fisheries.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to retrieve AI analysis.";
  }
};
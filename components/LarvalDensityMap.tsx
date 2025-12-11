import React, { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import { GulfRegion, LarvalPoint } from '../types';
import { Map, Wind, Layers, Activity, Thermometer, Droplet, Waves, Sliders, FlaskConical, Navigation, Database, ShieldAlert, Trees, ExternalLink } from 'lucide-react';
import { generateDynamicSpawningBoundary, GULF_SUBREGIONS, simulateGulfEnvironment, getConservationZones, GULF_WATER_POLYGON } from '../utils/biologyModels';

interface LarvalDensityMapProps {
  larvae: LarvalPoint[];
  region: GulfRegion;
  month: number;
  sst: number;
  chlorophyll: number;
  salinity: number;
  ph: number; 
  viabilityScore: number;
  hatchingWindow: { start: Date, end: Date };
  allRegionsData?: Record<GulfRegion, { 
    larvae: LarvalPoint[], 
    viability: number, 
    sst: number,
    chlorophyll: number,
    salinity: number,
    ph: number,
    advisoryAction?: string,
    advisoryLevel?: 'SAFE' | 'WARNING' | 'CRITICAL' | 'CLOSED'
  }>;
}

type MapLayer = 'larvae' | 'sst' | 'chla' | 'salinity' | 'ph' | 'currents' | 'dmcr';

export const LarvalDensityMap: React.FC<LarvalDensityMapProps> = ({ 
  larvae, region, month, sst, chlorophyll, salinity, ph, viabilityScore, hatchingWindow, allRegionsData
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const heatmapOverlayRef = useRef<L.ImageOverlay | null>(null);
  
  const [activeLayer, setActiveLayer] = useState<MapLayer>('larvae');

  // Determine season text
  const isMonsoon = (month >= 5 && month <= 10) || (month >= 11 || month === 1);
  
  // Color scale based on viability
  const getViabilityColor = (score: number) => score > 60 ? "#22c55e" : score > 30 ? "#eab308" : "#ef4444";
  const viabilityColor = getViabilityColor(viabilityScore);

  // Data Source Mapping
  const getDataSourceInfo = (layer: MapLayer) => {
    switch(layer) {
      case 'sst': return { source: 'GISTDA / NOAA-20', sensor: 'VIIRS Satellite' };
      case 'chla': return { source: 'NASA OB.DAAC', sensor: 'MODIS-Aqua L3m' };
      case 'salinity': return { source: 'HYCOM Model', sensor: 'Reanalysis' };
      case 'ph': return { source: 'Thai Water / DMCR', sensor: 'Autostation Buoys' };
      case 'currents': return { source: 'OSCAR (ESR)', sensor: 'Altimetry/Wind' };
      case 'dmcr': return { source: 'DMCR Marine Map', sensor: 'GIS Database' };
      default: return { source: 'DoF Thailand', sensor: 'Larval Survey Model' };
    }
  };

  const currentSource = getDataSourceInfo(activeLayer);

  // --- PROFESSIONAL COLOR SCALES (Jet/Rainbow & Scientific) ---
  const getJetColorRGB = (norm: number): [number, number, number] => {
    // Jet/Rainbow Colormap: Blue -> Cyan -> Yellow -> Orange -> Red
    // norm is 0 to 1
    let r = 0, g = 0, b = 0;
    
    if (norm < 0.125) { // Deep Blue to Blue
       b = 128 + norm * 8 * 127; 
    } else if (norm < 0.375) { // Blue to Cyan
       b = 255;
       g = (norm - 0.125) * 4 * 255;
    } else if (norm < 0.625) { // Cyan to Yellow
       g = 255;
       b = 255 - (norm - 0.375) * 4 * 255;
       r = (norm - 0.375) * 4 * 255;
    } else if (norm < 0.875) { // Yellow to Red
       r = 255;
       g = 255 - (norm - 0.625) * 4 * 255;
    } else { // Red to Dark Red
       r = 255 - (norm - 0.875) * 8 * 127;
    }
    return [Math.max(0,Math.min(255,r)), Math.max(0,Math.min(255,g)), Math.max(0,Math.min(255,b))];
  };

  const getSstColorRGB = (t: number): [number, number, number] => {
    const min = 26;
    const max = 33;
    const norm = Math.max(0, Math.min(1, (t - min) / (max - min)));
    return getJetColorRGB(norm);
  };

  const getChlaColorRGB = (c: number): [number, number, number] => {
    // Turbo-like for Biology
    const norm = Math.max(0, Math.min(1, c / 5.0));
    return getJetColorRGB(norm); // Use Jet for consistency with scientific maps
  };

  const getSalinityColorRGB = (s: number): [number, number, number] => {
     const norm = Math.max(0, Math.min(1, (s - 20) / 15)); 
     // Reverse Jet? Or Blue-White-Red. Let's use Jet for high contrast.
     return getJetColorRGB(norm);
  };

  const interpolateColor = (c1: [number, number, number], c2: [number, number, number], f: number): [number, number, number] => {
      return [
          Math.round(c1[0] + (c2[0] - c1[0]) * f),
          Math.round(c1[1] + (c2[1] - c1[1]) * f),
          Math.round(c1[2] + (c2[2] - c1[2]) * f)
      ];
  };

  // --- VECTOR DRAWING HELPER ---
  const drawArrow = (ctx: CanvasRenderingContext2D, x: number, y: number, angleDeg: number, length: number, color: string) => {
      const angleRad = (angleDeg - 90) * (Math.PI / 180); // Adjusting for 0 = North (Up) but canvas 0 angle is Right.
      // Actually standard met: 0 deg = Wind from North (blowing South). 
      // But here we usually mean flow direction. Let's assume Angle is "Flow Towards".
      // Math: 0 rad = East. 
      // Input angle: 0 = North, 90 = East. 
      // Canvas angle = (Angle - 90) radians.
      
      const toX = x + length * Math.cos(angleRad);
      const toY = y + length * Math.sin(angleRad);

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(toX, toY);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Arrowhead
      const headLen = length * 0.35;
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - headLen * Math.cos(angleRad - Math.PI / 6), toY - headLen * Math.sin(angleRad - Math.PI / 6));
      ctx.lineTo(toX - headLen * Math.cos(angleRad + Math.PI / 6), toY - headLen * Math.sin(angleRad + Math.PI / 6));
      ctx.lineTo(toX, toY);
      ctx.fillStyle = color;
      ctx.fill();
  };

  // --- HEATMAP & VECTOR ENGINE ---
  const generateHeatmapOverlay = (type: MapLayer, bounds: L.LatLngBoundsExpression): string | null => {
      if (!['sst', 'chla', 'salinity', 'ph', 'currents'].includes(type)) return null;

      // High Resolution for sharp rendering
      const width = 800; 
      const height = 800;

      // 1. Create a temporary canvas for pixel generation (IDW)
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return null;

      const imgData = tempCtx.createImageData(width, height);
      
      // Simulation Anchors (The 4 regions)
      const anchors = Object.values(GulfRegion).map(r => {
          let rLat = 0, rLon = 0;
          const subCoords = GULF_SUBREGIONS[r];
          rLat = subCoords[0][0]; 
          rLon = subCoords[0][1];

          let val = 0;
          let speed = 0;
          let dir = 0;

          if (allRegionsData) {
              const d = allRegionsData[r];
              if (type === 'sst') val = d.sst;
              else if (type === 'chla') val = d.chlorophyll;
              else if (type === 'salinity') val = d.salinity;
              else if (type === 'ph') val = d.ph;
              else if (type === 'currents') {
                   // For currents, heatmap is speed
                   // User image shows Heatmap + Arrows. Let's use Speed as Heatmap.
                   val = 0; // Will be calculated from speed later
              }
          }
          
          // Re-simulate to ensure we have Speed/Dir for vector field
          const sim = simulateGulfEnvironment(month);
          const env = sim[r];
          speed = env.speed;
          dir = env.direction;
          
          if (!allRegionsData) {
              if (type === 'sst') val = (r === region ? sst : env.sst);
              else if (type === 'chla') val = (r === region ? chlorophyll : env.chla);
              else if (type === 'salinity') val = (r === region ? salinity : env.salinity);
              else if (type === 'ph') val = (r === region ? ph : env.ph);
              else if (type === 'currents') val = env.speed; // Speed heatmap
          } else if (type === 'currents') {
             // If we have allRegionsData, we might not have passed speed in the simplified payload.
             // We use the simulated value for the vector field continuity.
             val = env.speed; 
          }

          return { lat: rLat, lon: rLon, val, speed, dir };
      });

      const minLat = 6.0, maxLat = 14.0;
      const minLon = 98.5, maxLon = 103.5;

      // 2. RENDER HEATMAP PIXELS
      for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
              const lat = maxLat - (y / height) * (maxLat - minLat);
              const lon = minLon + (x / width) * (maxLon - minLon);

              let numerator = 0;
              let denominator = 0;
              
              anchors.forEach(anchor => {
                  const dist = Math.sqrt(Math.pow(lat - anchor.lat, 2) + Math.pow(lon - anchor.lon, 2));
                  const weight = 1 / (Math.pow(dist, 2.8) + 0.00001); 
                  numerator += anchor.val * weight;
                  denominator += weight;
              });

              let val = numerator / denominator;
              // Noise Removed for smooth gradient

              let r=0, g=0, b=0, a=200; // High opacity for vivid map
              
              if (type === 'sst') [r,g,b] = getSstColorRGB(val);
              else if (type === 'chla') [r,g,b] = getChlaColorRGB(val);
              else if (type === 'salinity') [r,g,b] = getSalinityColorRGB(val);
              else if (type === 'ph') {
                  const norm = Math.max(0, Math.min(1, (val - 7.5) / 1.0));
                  [r,g,b] = getJetColorRGB(norm);
              } else if (type === 'currents') {
                  // Speed Heatmap: 0.0 - 1.0 m/s
                  const norm = Math.max(0, Math.min(1, val / 1.0));
                  [r,g,b] = getJetColorRGB(norm);
              }

              const index = (y * width + x) * 4;
              imgData.data[index] = r;
              imgData.data[index+1] = g;
              imgData.data[index+2] = b;
              imgData.data[index+3] = a; 
          }
      }
      tempCtx.putImageData(imgData, 0, 0);

      // 3. APPLY MASKING TO MAIN CANVAS
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.save();
      ctx.beginPath();
      // Use exported Polygon for Masking
      if (GULF_WATER_POLYGON.length > 0) {
          const first = GULF_WATER_POLYGON[0];
          const startX = ((first[1] - minLon) / (maxLon - minLon)) * width;
          const startY = ((maxLat - first[0]) / (maxLat - minLat)) * height;
          ctx.moveTo(startX, startY);

          for (let i = 1; i < GULF_WATER_POLYGON.length; i++) {
              const pt = GULF_WATER_POLYGON[i];
              const px = ((pt[1] - minLon) / (maxLon - minLon)) * width;
              const py = ((maxLat - pt[0]) / (maxLat - minLat)) * height;
              ctx.lineTo(px, py);
          }
      }
      ctx.closePath();
      ctx.clip(); // Mask applied

      // Draw the heatmap (masked)
      ctx.filter = 'blur(15px)'; // SMOOTHING MAGIC: Gaussian blur to blend IDW artifacts
      ctx.drawImage(tempCanvas, 0, 0);
      ctx.filter = 'none'; // Reset filter so vectors are sharp

      // 4. RENDER VECTOR FIELD (Arrows) - also masked
      if (type === 'currents') {
          const gridSize = 35; // Pixels between arrows
          
          for (let y = gridSize/2; y < height; y += gridSize) {
              for (let x = gridSize/2; x < width; x += gridSize) {
                  const lat = maxLat - (y / height) * (maxLat - minLat);
                  const lon = minLon + (x / width) * (maxLon - minLon);

                  // Interpolate U and V components for smooth direction changes
                  let uSum = 0, vSum = 0, wSum = 0;
                  
                  anchors.forEach(anchor => {
                      const dist = Math.sqrt(Math.pow(lat - anchor.lat, 2) + Math.pow(lon - anchor.lon, 2));
                      const weight = 1 / (Math.pow(dist, 2.2) + 0.0001);
                      
                      const rad = (anchor.dir - 90) * (Math.PI / 180); // Convert compass deg to math rad
                      const u = anchor.speed * Math.cos(rad);
                      const v = anchor.speed * Math.sin(rad);
                      
                      uSum += u * weight;
                      vSum += v * weight;
                      wSum += weight;
                  });
                  
                  const u = uSum / wSum;
                  const v = vSum / wSum;
                  
                  // const speed = Math.sqrt(u*u + v*v);
                  let angleRad = Math.atan2(v, u);
                  let angleDeg = (angleRad * 180 / Math.PI) + 90; // Back to compass for consistency
                  
                  // Arrow color: Black for high contrast on Jet map
                  const arrowColor = 'rgba(255, 255, 255, 0.8)'; // White arrows for Dark Map
                  drawArrow(ctx, x, y, angleDeg, 12, arrowColor);
              }
          }
      }

      ctx.restore(); // Remove mask for any subsequent operations if needed

      return canvas.toDataURL();
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: false
      }).setView([10.0, 100.5], 6);

      // Dark Matter Base map for Scientific Look
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 13
      }).addTo(map);
      
      L.control.attribution({ position: 'bottomright' }).addAttribution('&copy; OSM &copy; CARTO').addTo(map);
      L.control.zoom({ position: 'topright' }).addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    map.invalidateSize();

    if (map && layerGroup) {
      layerGroup.clearLayers();
      if (heatmapOverlayRef.current) {
          heatmapOverlayRef.current.remove();
          heatmapOverlayRef.current = null;
      }

      // --- RENDER HIGH-RES HEATMAP & VECTORS ---
      if (['sst', 'chla', 'salinity', 'ph', 'currents'].includes(activeLayer)) {
          const bounds: L.LatLngBoundsExpression = [[6.0, 98.5], [14.0, 103.5]];
          const dataUrl = generateHeatmapOverlay(activeLayer, bounds);
          if (dataUrl) {
              heatmapOverlayRef.current = L.imageOverlay(dataUrl, bounds, {
                  opacity: 0.75, // Lower opacity for dark map
                  interactive: false,
                  zIndex: 1
              }).addTo(map);
          }
      }

      // --------------------------
      // LARVAE LAYER
      // --------------------------
      if (activeLayer === 'larvae') {
        const drawRegionLarvae = (r: GulfRegion, pts: LarvalPoint[], vScore: number, rSst: number) => {
            const vColor = getViabilityColor(vScore);
            const boundaryPoints = generateDynamicSpawningBoundary(r, rSst, month);
            
            // Boundary
            const boundaryColor = vScore > 50 ? "#3b82f6" : "#ef4444"; 
            L.polygon(boundaryPoints, {
              color: boundaryColor,
              weight: 2,
              dashArray: "5, 5",
              fillColor: boundaryColor,
              fillOpacity: 0.1,
            }).addTo(layerGroup);

            // Points
            pts.forEach(p => {
              L.circleMarker([p.lat, p.lon], {
                radius: 3,
                fillColor: vColor,
                color: vColor,
                weight: 0,
                opacity: 0.9,
                fillOpacity: p.opacity
              }).addTo(layerGroup);
            });
        };

        if (allRegionsData) {
            (Object.keys(allRegionsData) as GulfRegion[]).forEach((rKey) => {
                const data = allRegionsData[rKey];
                drawRegionLarvae(rKey, data.larvae, data.viability, data.sst);

                // Advisory Badges
                if (data.advisoryAction) {
                  const coords = GULF_SUBREGIONS[rKey];
                  let latSum = 0, lonSum = 0;
                  coords.forEach(c => { latSum += c[0]; lonSum += c[1]; });
                  const center = [latSum / coords.length, lonSum / coords.length];
                  
                  const bgClass = data.advisoryLevel === 'CRITICAL' ? 'bg-red-900/90 border-red-500 text-white' :
                                  data.advisoryLevel === 'WARNING' ? 'bg-amber-800/90 border-amber-500 text-white' :
                                  data.advisoryLevel === 'CLOSED' ? 'bg-slate-800/90 border-slate-500 text-slate-200' :
                                  'bg-green-800/90 border-green-500 text-white';

                  const icon = L.divIcon({
                      className: 'custom-advisory-badge',
                      html: `<div class="flex flex-col items-center justify-center">
                               <div class="${bgClass} px-3 py-1 rounded shadow-lg border text-[10px] font-bold text-center whitespace-nowrap opacity-95 backdrop-blur-sm">
                                  ${data.advisoryAction}
                               </div>
                             </div>`,
                      iconSize: [120, 30],
                      iconAnchor: [60, 15] 
                  });
                  L.marker([center[0], center[1] as number], { icon, zIndexOffset: 1000 }).addTo(layerGroup);
                }
            });
        } else {
            drawRegionLarvae(region, larvae, viabilityScore, sst);
        }
      } 
      
      // --------------------------
      // DMCR CONSERVATION LAYER
      // --------------------------
      if (activeLayer === 'dmcr') {
         const zones = getConservationZones();
         zones.forEach(zone => {
            if (zone.type === 'MPA' || zone.type === 'Mangrove') {
                const color = zone.type === 'MPA' ? '#ef4444' : '#22c55e';
                L.polygon(zone.coordinates as [number, number][], {
                    color: color,
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 0.4,
                    dashArray: zone.type === 'MPA' ? '5,5' : undefined
                }).addTo(layerGroup);
            } else if (zone.type === 'ArtificialReef') {
                 L.circleMarker(zone.coordinates as unknown as [number, number], {
                     radius: 6,
                     color: '#cbd5e1',
                     fillColor: '#64748b',
                     fillOpacity: 0.9
                 }).addTo(layerGroup);
            }
         });
      }

    }
  }, [larvae, viabilityColor, region, month, sst, chlorophyll, salinity, ph, viabilityScore, activeLayer, allRegionsData]);

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl h-full flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-cyan-400"></div>
      
      <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Map size={20} className="text-cyan-400" /> Oceanographic Surveillance
          </h3>
          <p className="text-sm text-slate-400">
             {allRegionsData ? 'High-Res Forecast (Dark Matter Mode)' : 'Regional Analysis'}
          </p>
        </div>
        
        {/* Layer Controls */}
        <div className="flex bg-slate-800 p-1 rounded-lg flex-wrap gap-1 border border-slate-700">
           <button 
             onClick={() => setActiveLayer('larvae')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'larvae' ? 'bg-slate-700 text-cyan-400 shadow-sm border border-slate-600' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <Activity size={12}/> Larvae
           </button>
           <button 
             onClick={() => setActiveLayer('sst')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'sst' ? 'bg-gradient-to-r from-blue-900 via-blue-600 to-red-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <Thermometer size={12}/> SST
           </button>
           <button 
             onClick={() => setActiveLayer('chla')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'chla' ? 'bg-gradient-to-r from-green-900 via-green-600 to-yellow-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <Droplet size={12}/> Chl-a
           </button>
           <button 
             onClick={() => setActiveLayer('salinity')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'salinity' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <Waves size={12}/> Salinity
           </button>
           <button 
             onClick={() => setActiveLayer('ph')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'ph' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <FlaskConical size={12}/> pH
           </button>
           <button 
             onClick={() => setActiveLayer('currents')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'currents' ? 'bg-slate-700 text-white shadow-sm ring-1 ring-slate-500' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <Navigation size={12}/> Currents
           </button>
           <button 
             onClick={() => setActiveLayer('dmcr')}
             className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${activeLayer === 'dmcr' ? 'bg-red-900/50 text-red-400 shadow-sm border border-red-900' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <ShieldAlert size={12}/> DMCR
           </button>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[400px] relative rounded-lg border border-slate-700 overflow-hidden z-0 bg-slate-950">
         <div ref={mapContainerRef} className="absolute inset-0 z-0" style={{ height: '100%', width: '100%' }} />
         
         <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-sm px-4 py-3 rounded-lg shadow-lg border border-slate-700 z-[500] text-right pointer-events-none min-w-[140px]">
            <div className="text-[10px] text-slate-500 uppercase font-bold flex items-center justify-end gap-1">
                <Database size={10} /> Data Source
            </div>
            <div className="text-sm font-bold text-slate-200 mt-0.5">{currentSource.source}</div>
            <div className="text-[10px] text-slate-400 font-mono">{currentSource.sensor}</div>
         </div>
         
         {/* LEGEND OVERLAY (Dynamic with Jet Scale) */}
         <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm p-3 rounded-md shadow-lg border border-slate-700 text-xs z-[500]">
            <div className="font-bold text-slate-300 mb-2 flex items-center gap-1"><Layers size={12}/> {activeLayer.toUpperCase()} SCALE</div>
            
            {activeLayer === 'sst' && (
                <div className="w-40">
                    <div className="h-3 w-full rounded bg-gradient-to-r from-blue-800 via-cyan-400 via-yellow-400 to-red-600 mb-1"></div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>26°C</span>
                        <span>33°C</span>
                    </div>
                </div>
            )}
             {activeLayer === 'chla' && (
                <div className="w-40">
                    <div className="h-3 w-full rounded bg-gradient-to-r from-blue-900 via-green-500 to-red-700 mb-1"></div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>0.0</span>
                        <span>5.0+ mg/m³</span>
                    </div>
                </div>
            )}
            {activeLayer === 'currents' && (
                <div className="w-40">
                    <div className="h-3 w-full rounded bg-gradient-to-r from-blue-800 via-cyan-400 to-yellow-400 mb-1"></div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>0.0 m/s</span>
                        <span>1.0 m/s</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                        <Navigation size={10} className="text-slate-300"/> Vector Direction
                    </div>
                </div>
            )}
         </div>
      </div>
      
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
         <div className="flex items-center gap-1">
            <Wind size={14} className="text-slate-500" />
            <span>Monsoon Phase: <strong className="text-slate-300">{isMonsoon ? 'Strong (SW/NE)' : 'Weak (Transition)'}</strong></span>
         </div>
         <div>Vector Field Interpolation (IDW)</div>
      </div>
    </div>
  );
};
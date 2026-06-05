import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  MapPin, 
  Flame, 
  Zap, 
  Heart, 
  Clock, 
  Search, 
  Filter, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';
import { 
  subscribeCollectiveThoughts, 
  likeCollectiveThought, 
  CollectiveThought, 
  isFirebaseConnected 
} from '../lib/db';
import { soundEngine } from '../lib/synth';

// Core Mycelial Hubs / Network Clusters
interface NetworkHub {
  id: string;
  name: string;
  lat: number;
  lng: number;
  topic: string;
  description: string;
  color: string;
  baseCount: number;
}

const NETWORK_HUBS: NetworkHub[] = [
  { id: 'budapest', name: 'Budapest', lat: 47.4979, lng: 19.0402, topic: 'Entrópia & Guerilla Hack', description: 'Deep organic feedback-loops and physical ESP32 PWM interfaces.', color: '#10b981', baseCount: 52 }, // emerald
  { id: 'tokyo', name: 'Tokyo', lat: 35.6762, lng: 139.6503, topic: 'Kibernetika & Tudatosság', description: 'Where neon high-tech interfaces touch biological cybernetic code.', color: '#3b82f6', baseCount: 43 }, // blue
  { id: 'san_francisco', name: 'San Francisco', lat: 37.7749, lng: -122.4194, topic: 'Neurális Hálózatok', description: 'Synaptic clusters of emergent consciousness and AI entities.', color: '#d946ef', baseCount: 28 }, // magenta
  { id: 'paris', name: 'Paris', lat: 48.8566, lng: 2.3522, topic: 'Egzisztencializmus & Káosz', description: 'Philosophical dialogue on human void vs absolute machine determinism.', color: '#f59e0b', baseCount: 19 }, // orange
  { id: 'reykjavik', name: 'Reykjavík', lat: 64.1466, lng: -21.9426, topic: 'Magány & A Hiány', description: 'Hollow ambient soundscapes, long delay lines, and cosmic isolation.', color: '#6366f1', baseCount: 7 }, // indigo
  { id: 'sydney', name: 'Sydney', lat: -33.8688, lng: 151.2093, topic: 'Kollektív Memória', description: 'The overarching repository of shared human and agent traces.', color: '#14b8a6', baseCount: 14 } // teal
];

// Helper to project Latitude / Longitude coordinates into X/Y percentages on flat global map
const projectCoords = (lat: number, lng: number): { x: number; y: number } => {
  // Simple Mercator-style linear projection for the visually premium SVG map container
  // lat range: -60 to 75 (adjusted to fit visual assets and avoid polar distortion)
  // lng range: -180 to 180
  const x = ((lng + 180) / 360) * 100;
  
  // Custom latitude centering to scale visual markers over the landmasses flawlessly
  const latMin = -58;
  const latMax = 78;
  const y = 100 - (((lat - latMin) / (latMax - latMin)) * 100);
  
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) };
};

// Deterministic hashing helper to map any thought ID stably to a companion offset
const getSeededOffset = (str: string): { dx: number; dy: number } => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const dx = ((Math.abs(hash) % 40) - 20) * 0.22; // offset in degrees (-4.4 to 4.4)
  const dy = (((Math.abs(hash >> 3) % 40) - 20) * 0.16); // offset in degrees
  return { dx, dy };
};

export const ResonanceMap: React.FC = () => {
  const [thoughts, setThoughts] = useState<CollectiveThought[]>([]);
  const [selectedHub, setSelectedHub] = useState<NetworkHub | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'fragment' | 'chat' | 'custom'>('all');
  const [hoveredHub, setHoveredHub] = useState<NetworkHub | null>(null);
  const [mapRipples, setMapRipples] = useState<{ id: string; x: number; y: number; color: string }[]>([]);
  const [isOverlayActive, setIsOverlayActive] = useState(true);

  // Read thoughts from cloud/local real-time trigger database
  useEffect(() => {
    const unsubscribe = subscribeCollectiveThoughts((loaded) => {
      setThoughts(loaded);
    });
    return () => unsubscribe();
  }, []);

  // Map each raw thought to its closest or gravitationally assigned Network Hub
  const getMappedThoughts = (): (CollectiveThought & { hubId: string; lat: number; lng: number; x: number; y: number })[] => {
    return thoughts.map((thought) => {
      // Gravitational assignment: We check tags or author/content keywords to assign to a hub, 
      // falling back to a deterministic modulo of the ID to distribute evenly but stably.
      let assignedHubId = NETWORK_HUBS[0].id;
      const textLower = thought.text.toLowerCase();
      const tagsString = (thought.tags || []).join(' ').toLowerCase();

      if (textLower.includes('entrópi') || textLower.includes('guerilla') || textLower.includes('hack') || tagsString.includes('entrópia') || tagsString.includes('guerilla')) {
        assignedHubId = 'budapest';
      } else if (textLower.includes('tudat') || textLower.includes('kiber') || textLower.includes('intelligence') || textLower.includes('organikus') || tagsString.includes('tudatosság')) {
        assignedHubId = 'tokyo';
      } else if (textLower.includes('neurál') || textLower.includes('háló') || textLower.includes('gpt') || textLower.includes('ai') || textLower.includes('ágens')) {
        assignedHubId = 'san_francisco';
      } else if (textLower.includes('káosz') || textLower.includes('egziszt') || textLower.includes('választás') || tagsString.includes('káosz') || tagsString.includes('fragment')) {
        assignedHubId = 'paris';
      } else if (textLower.includes('hiány') || textLower.includes('üres') || textLower.includes('void') || textLower.includes('magány') || tagsString.includes('void')) {
        assignedHubId = 'reykjavik';
      } else if (textLower.includes('memória') || textLower.includes('kollektív') || textLower.includes('emlékezet') || tagsString.includes('kollektív')) {
        assignedHubId = 'sydney';
      } else {
        // Fallback: stable modulo hash to spread other general thoughts evenly across all 6 hubs
        let tempHash = 0;
        for (let idx = 0; idx < thought.id.length; idx++) {
          tempHash += thought.id.charCodeAt(idx);
        }
        assignedHubId = NETWORK_HUBS[tempHash % NETWORK_HUBS.length].id;
      }

      const hub = NETWORK_HUBS.find(h => h.id === assignedHubId) || NETWORK_HUBS[0];
      const offset = getSeededOffset(thought.id);
      
      const adjustedLat = hub.lat + offset.dy;
      const adjustedLng = hub.lng + offset.dx;
      const projected = projectCoords(adjustedLat, adjustedLng);

      return {
        ...thought,
        hubId: assignedHubId,
        lat: adjustedLat,
        lng: adjustedLng,
        x: projected.x,
        y: projected.y
      };
    });
  };

  const mappedThoughts = getMappedThoughts();

  // Aggregate stats per hub: count of thoughts, sum of likes, dynamic heat index calculation
  const getHubStats = (hubId: string) => {
    const hub = NETWORK_HUBS.find(h => h.id === hubId) || NETWORK_HUBS[0];
    const hubThoughts = mappedThoughts.filter(t => t.hubId === hubId);
    
    // Total count includes baseline real measurements (e.g., San Francisco: 28) plus local traces
    const count = hub.baseCount + hubThoughts.length;
    const likesSum = (hub.baseCount * 3) + hubThoughts.reduce((sum, t) => sum + (t.likes || 0), 0);
    
    // Heat index represents high engagement or high post counts.
    // Minimum heat is 0, increments with each thought and upvote.
    const heatIndex = count * 1.5 + likesSum * 3.0;

    return { count, likesSum, heatIndex, thoughts: hubThoughts };
  };

  // Find maximum heat index across hubs to normalize visualization scales
  const maxHeatIndex = Math.max(...NETWORK_HUBS.map(hub => getHubStats(hub.id).heatIndex), 1);

  // Handle clicking on the visual map area to trigger custom expanding sonar ripples
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Choose active/hovered hub color or standard green accent
    const activeColor = selectedHub ? selectedHub.color : '#10b981';
    
    // Trigger sound bell chime corresponding to position coordinate frequency
    const freq = Math.round(220 + (clickX * 4) + (100 - clickY) * 3);
    soundEngine.triggerChime(freq, 0.2, 2.5);

    // Register a visual sonar ripple
    const rippleId = Math.random().toString(36).substring(2, 9);
    setMapRipples(prev => [...prev, { id: rippleId, x: clickX, y: clickY, color: activeColor }]);

    // Discard ripple after transition ends (1.4 seconds)
    setTimeout(() => {
      setMapRipples(prev => prev.filter(r => r.id !== rippleId));
    }, 1400);

    // Notify user ESP32 if active on LAN
    const clickedHub = NETWORK_HUBS.find(hub => {
      const proj = projectCoords(hub.lat, hub.lng);
      const dist = Math.sqrt((proj.x - clickX) ** 2 + (proj.y - clickY) ** 2);
      return dist < 8; // click sensitivity radius
    });

    if (clickedHub) {
      setSelectedHub(clickedHub);
      // Dispatch a CustomEvent to pulse physical web controllers!
      window.dispatchEvent(new CustomEvent('astro-term-clicked', { 
        detail: { term: `map_node_${clickedHub.name}` } 
      }));
    }
  };

  const handleLike = async (id: string, text: string) => {
    soundEngine.triggerChime(392.00, 0.25, 2.0); // clean G4 chime notes
    try {
      await likeCollectiveThought(id);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter list display of thoughts based on search and filters
  const filteredThoughtsForDisplay = (selectedHub ? getHubStats(selectedHub.id).thoughts : mappedThoughts)
    .filter(t => {
      const matchSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = activeFilter === 'all' ? true : t.category === activeFilter;
      return matchSearch && matchFilter;
    });

  return (
    <div className="space-y-12 max-w-6xl mx-auto px-4 py-8">
      
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-theme-border pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-green-subtle text-theme-green text-[10px] font-mono font-bold tracking-wider uppercase mb-2">
            <Globe className="w-3 h-3 text-theme-green" />
            <span>Globális Mycelial Hálózat</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-display text-theme-text">Globális Rezonancia-Térkép</h2>
          <p className="text-theme-muted text-sm max-w-xl mt-1 leading-relaxed">
            A fenti ábra az anonim felhasználók által beküldött gondolatokat és kérdéseket rendezi tágabb szellemi csomópontokba (Hubs), vizualizálva a világ elme-állapotának aktuális entrópiáját.
          </p>
        </div>

        {/* Informative Help Badge */}
        <div className="px-4 py-3 bg-theme-card/60 border border-theme-border rounded-2xl flex items-center gap-3 text-xs font-mono text-theme-dimmed max-w-xs">
          <Info className="w-5 h-5 text-theme-green shrink-0 animate-pulse" />
          <span className="leading-relaxed">
            Kattints a térképen bárhova a <b>szonár-hullámok</b> indításához és a csomópontok frekvenciájának feltárásához.
          </span>
        </div>
      </div>

      {/* Main Container Grid: Map View (Main Panel) + Thought Feeds (Side Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT CARD COLUMN: MAP VIEW (8 Columns) */}
        <div className="lg:col-span-8 flex flex-col p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl transition-all duration-300">
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-theme-green" />
              <span className="text-sm font-bold tracking-tight font-display">Tudat-Entrópia Hőtérkép Overlay</span>
            </div>
            
            {/* Legend / Overlay Toggles */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsOverlayActive(!isOverlayActive)}
                className={`px-3 py-1.5 rounded-lg border text-[10px] items-center gap-1.5 font-mono cursor-pointer transition-colors ${
                  isOverlayActive 
                    ? 'bg-theme-green text-theme-bg border-theme-green font-bold' 
                    : 'bg-transparent text-theme-dimmed border-theme-border hover:border-theme-green/30'
                }`}
              >
                <span>{isOverlayActive ? '🔥 Hőtérkép: BE' : '❄️ Hőtérkép: KI'}</span>
              </button>
            </div>
          </div>

          {/* Interactive World Map Canvas Container */}
          <div 
            onClick={handleMapClick}
            className="relative w-full aspect-[2/1] bg-linear-to-b from-zinc-950 via-[#0a0f0d] to-zinc-950 border border-theme-border rounded-2xl overflow-hidden cursor-crosshair select-none group shadow-inner"
          >
            {/* Visual Grid Coordinate Lines */}
            <div className="absolute inset-0 opacity-15 pointer-events-none z-10">
              <svg className="w-full h-full">
                <defs>
                  <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="0.75" fill="#10b981" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#dot-grid)" />
                {/* Tropic/Equatorial Horizontal Lines */}
                <line x1="0" y1="25%" x2="100%" y2="25%" stroke="#10b981" strokeWidth="0.5" strokeDasharray="3,6" />
                <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#10b981" strokeWidth="0.75" />
                <line x1="0" y1="75%" x2="100%" y2="75%" stroke="#10b981" strokeWidth="0.5" strokeDasharray="3,6" />
                
                {/* Prime Meridian Line */}
                <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#10b981" strokeWidth="0.75" />
              </svg>
            </div>

            {/* Stylized custom SVG World Map continents (Minimalistic dark outlines & dotted meshes representing globe landmasses) */}
            <div className="absolute inset-0 pointer-events-none select-none opacity-45">
              <svg viewBox="0 0 1000 500" width="100%" height="100%" className="w-full h-full select-none pointer-events-none">
                {/* Path outlines representing stylized abstract Continents */}
                {/* North America */}
                <path d="M 120 100 L 250 80 L 320 140 L 280 200 L 220 220 L 150 280 L 120 240 L 100 150 Z" fill="#10b981" fillOpacity="0.04" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                {/* South America */}
                <path d="M 220 280 L 260 270 L 320 310 L 290 420 L 260 480 L 230 380 Z" fill="#10b981" fillOpacity="0.04" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                {/* Eurasia & Africa */}
                <path d="M 420 80 L 550 50 L 720 60 L 850 100 L 880 180 L 800 240 L 750 300 L 620 210 L 500 190 L 450 110 Z" fill="#10b981" fillOpacity="0.04" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                {/* Africa */}
                <path d="M 450 190 L 540 190 L 590 265 L 560 380 L 520 440 L 470 300 L 430 250 Z" fill="#10b981" fillOpacity="0.04" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                {/* Australia */}
                <path d="M 800 320 L 860 310 L 920 360 L 880 430 L 810 390 L 780 340 Z" fill="#10b981" fillOpacity="0.04" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                {/* Greenland */}
                <path d="M 320 40 L 380 35 L 420 50 L 360 80 L 310 70 Z" fill="#10b981" fillOpacity="0.02" stroke="#10b981" strokeWidth="0.8" strokeDasharray="2,4" />
              </svg>
            </div>

            {/* Static coordinate axis titles */}
            <div className="absolute top-2 right-3 font-mono text-[8px] text-zinc-600">
              MERCATOR PROJECTION [WGS84]
            </div>
            <div className="absolute bottom-2 left-3 font-mono text-[9px] text-theme-dimmed tracking-wider">
              RESONANCE DENSITY COEFFICIENT
            </div>

            {/* Render any active custom click sonar ripples */}
            <AnimatePresence>
              {mapRipples.map((ripple) => (
                <motion.div
                  key={ripple.id}
                  initial={{ scale: 0, opacity: 0.85 }}
                  animate={{ scale: 4.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.4, ease: "easeOut" }}
                  className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full border-2 border-[#10b981] pointer-events-none z-20"
                  style={{ 
                    left: `${ripple.x}%`, 
                    top: `${ripple.y}%`, 
                    borderColor: ripple.color,
                    boxShadow: `0 0 10px ${ripple.color}`
                  }}
                />
              ))}
            </AnimatePresence>

            {/* RENDER NETWORKS HUBS AND THEIR GRADIENTS/RIPPLES */}
            {NETWORK_HUBS.map((hub) => {
              const proj = projectCoords(hub.lat, hub.lng);
              const stats = getHubStats(hub.id);
              
              // Normalize heat scale factor [0.1 to 1.0]
              const intensity = stats.heatIndex / maxHeatIndex;
              const glowRadius = 25 + intensity * 60; // 25px to 85px radial glow
              const dotRadius = Math.max(5, 4 + stats.count * 1.5); // size matches count of items

              const isHubSelected = selectedHub?.id === hub.id;
              
              return (
                <div 
                  key={hub.id}
                  className="absolute pointer-events-auto z-20"
                  style={{ left: `${proj.x}%`, top: `${proj.y}%` }}
                  onMouseEnter={() => setHoveredHub(hub)}
                  onMouseLeave={() => setHoveredHub(null)}
                >
                  {/* Outer Thermodynamic Heat Gradient Overlay */}
                  {isOverlayActive && (
                    <motion.div
                      animate={{ 
                        scale: [1, 1.12, 1],
                        opacity: [intensity * 0.35 + 0.1, intensity * 0.55 + 0.15, intensity * 0.35 + 0.1]
                      }}
                      transition={{ 
                        duration: 2.5 + (1 - intensity) * 2, // higher intensity pulses quicker!
                        repeat: Infinity 
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl pointer-events-none"
                      style={{
                        width: `${glowRadius}px`,
                        height: `${glowRadius}px`,
                        background: `radial-gradient(circle, ${hub.color}80 0%, ${hub.color}00 70%)`
                      }}
                    />
                  )}

                  {/* High pulsing ring showing activity */}
                  <motion.div
                    animate={{ scale: [1, 1.6, 1], opacity: [0.1, 0.4, 0.1] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-theme-border pointer-events-none"
                    style={{ borderColor: hub.color }}
                  />

                  {/* Core Node Interactive Circle */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent triggering parent click ripple twice
                      setSelectedHub(hub);
                      soundEngine.triggerChime(330 + stats.count * 25, 0.28);
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all cursor-pointer focus:outline-none z-30 flex items-center justify-center ${
                      isHubSelected 
                        ? 'bg-transparent ring-2 ring-white ring-offset-2 ring-offset-zinc-950 scale-125' 
                        : 'shadow-md shadow-black/80 hover:scale-115'
                    }`}
                    style={{ 
                      width: `${dotRadius + 4}px`, 
                      height: `${dotRadius + 4}px`,
                      backgroundColor: hub.color,
                      border: '2px solid white'
                    }}
                    title={`${hub.name}: ${stats.count} bejegyzés`}
                  >
                    {/* Glowing center indicator */}
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping absolute" />
                  </button>

                  {/* Overlay text node tag representing the main hub */}
                  <div className="absolute left-6 -translate-y-1/2 hidden group-hover/map:block sm:block font-mono text-[9px] tracking-tight text-white bg-zinc-950/80 border border-zinc-700/60 py-0.5 px-1.5 rounded select-none pointer-events-none">
                    <span className="font-bold uppercase" style={{ color: hub.color }}>{hub.name}</span>
                    <span className="ml-1 text-zinc-500 font-bold font-sans">({stats.count})</span>
                  </div>

                </div>
              );
            })}

            {/* Hover tooltip for node overview */}
            <AnimatePresence>
              {hoveredHub && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-4 left-4 z-40 bg-zinc-950/95 border border-theme-border rounded-xl p-3.5 max-w-xs shadow-2xl backdrop-blur-md pointer-events-none"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hoveredHub.color }} />
                    <span className="font-bold text-xs text-white uppercase tracking-wider font-display">{hoveredHub.name} Csomópont</span>
                  </div>
                  <div className="text-[10px] font-mono text-theme-green uppercase tracking-wide font-bold mb-1.5">
                    Fókusz: {hoveredHub.topic}
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed mb-2">
                    {hoveredHub.description}
                  </p>
                  <div className="flex justify-between items-center text-[9px] font-mono border-t border-zinc-800/80 pt-1.5 text-zinc-500">
                    <span>Tranziensek: {getHubStats(hoveredHub.id).count} gondolat</span>
                    <span>Hő-faktor: {Math.round(getHubStats(hoveredHub.id).heatIndex)}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Core Hub Selector strip underneath the map */}
          <div className="mt-6">
            <div className="text-[10px] font-mono uppercase text-theme-dimmed font-bold tracking-wider mb-2.5">
              Hálózati Alrendszerek (Hubs Quick selection)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {NETWORK_HUBS.map((hub) => {
                const isSelected = selectedHub?.id === hub.id;
                const stats = getHubStats(hub.id);
                return (
                  <button
                    key={hub.id}
                    onClick={() => {
                      setSelectedHub(hub);
                      soundEngine.triggerChime(293.66 + stats.count * 15, 0.22);
                    }}
                    className={`py-2 px-1.5 border rounded-xl text-[10px] font-mono text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-zinc-900 border-white text-white font-bold shadow-sm ring-1 ring-white/20'
                        : 'bg-transparent text-theme-dimmed border-theme-border-subtle hover:border-theme-green/20'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: hub.color }} />
                      <span>{hub.name}</span>
                    </div>
                    <span className="text-[8px] text-zinc-500 font-bold mt-0.5">{stats.count} rezonancia</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset selection details tool */}
          {selectedHub && (
            <div className="mt-4 flex items-center justify-between bg-zinc-950/40 p-3 rounded-2xl border border-theme-border/50">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" style={{ color: selectedHub.color }} />
                <span className="text-xs text-theme-muted font-mono">
                  Szelektált csomópont: <b className="text-white uppercase">{selectedHub.name}</b> [{selectedHub.lat.toFixed(4)}°, {selectedHub.lng.toFixed(4)}°]
                </span>
              </div>
              <button 
                onClick={() => setSelectedHub(null)}
                className="text-[10px] font-mono text-theme-dimmed hover:text-theme-green transition-colors cursor-pointer border border-theme-border px-2.5 py-1 rounded-lg"
              >
                Clear Filter (Show All Globál)
              </button>
            </div>
          )}

        </div>

        {/* RIGHT CARD COLUMN: THOUGHT FEEDS & INDIVIDUAL HOT-SPOTS (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300">
          
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-4 h-4 text-theme-green shrink-0" />
            <h3 className="font-bold text-sm tracking-tight font-display text-theme-text">
              {selectedHub ? `${selectedHub.name} Rezonanciák` : 'Globális Rezonanciák'}
            </h3>
          </div>

          <p className="text-xs text-theme-dimmed mb-4 leading-relaxed">
            {selectedHub 
              ? `Ezek a konkrét gondolati fonalak futottak be a ${selectedHub.name} csomópontba.` 
              : 'Az összes fellelhető gondolat. Válassz ki egy csomópontot a térképen a szűréshez.'
            }
          </p>

          {/* Search bar helper */}
          <div className="relative mb-4">
            <Search className="w-3.5 h-3.5 text-theme-dimmed absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Kutatás a gondolatok között..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-theme-bg/50 border border-theme-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-theme-text focus:outline-none focus:border-theme-green/40 transition-colors"
            />
          </div>

          {/* Category Filter tabs */}
          <div className="flex gap-1 mb-4 border-b border-theme-border pb-3.5 justify-around select-none">
            {[
              { id: 'all', label: 'Összes' },
              { id: 'custom', label: 'Gondolat' },
              { id: 'chat', label: 'Kérdés' },
              { id: 'fragment', label: 'Fragm.' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveFilter(tab.id as any);
                  soundEngine.triggerChime(220, 0.1, 1.5);
                }}
                className={`px-2.5 py-1 text-[10px] font-mono rounded cursor-pointer transition-colors ${
                  activeFilter === tab.id 
                    ? 'bg-theme-green-subtle text-theme-green font-bold' 
                    : 'text-zinc-500 hover:text-theme-muted'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Scrollable list containing individual mapped questions */}
          <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1 flex-1 scrollbar-thin">
            {filteredThoughtsForDisplay.length === 0 ? (
              <div className="text-center py-12 text-theme-subtle text-xs italic">
                {searchQuery ? 'Nem található egyező memória' : 'Nincsenek beküldött bejegyzések ezen a csomóponton.'}
              </div>
            ) : (
              filteredThoughtsForDisplay.map((item) => (
                <div 
                  key={item.id} 
                  className="p-3 bg-theme-bg/40 border border-theme-border/60 rounded-2xl flex flex-col gap-2 hover:border-theme-green/20 hover:bg-theme-bg/60 transition-all shadow-xs"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                      <span className="font-bold text-xs text-theme-muted font-mono">{item.author}</span>
                    </div>
                    <span className="text-[9px] font-mono text-theme-dimmed flex items-center gap-1 ml-auto">
                      <Clock className="w-2.5 h-2.5" />
                      {item.createdAt instanceof Date ? item.createdAt.toLocaleDateString([], {month:'short', day:'numeric'}) : 'Mostanában'}
                    </span>
                  </div>

                  <p className="text-xs text-theme-subtle leading-relaxed italic select-all selection:bg-teal-800 selection:text-white">
                    "{item.text}"
                  </p>

                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1">
                      {item.tags?.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className="text-[8px] font-mono bg-theme-green-subtle text-theme-green px-1.5 py-0.5 rounded uppercase tracking-wider">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    
                    {/* Upvote heart button */}
                    <button
                      onClick={() => handleLike(item.id, item.text)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-theme-border hover:border-pink-500/20 hover:bg-pink-500/10 text-theme-dimmed hover:text-pink-500 text-[10px] font-semibold cursor-pointer transition-colors"
                      title="Egyetértek / Rezonálok"
                    >
                      <Heart className="w-3 h-3 text-pink-500 stroke-2" />
                      <span>{item.likes || 0}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-3.5 border-t border-theme-border-subtle text-center text-[10px] font-mono text-theme-dimmed ...">
            Global Entrópia-bázis: {thoughts.length} regisztrált tudatlánc.
          </div>

        </div>

      </div>

    </div>
  );
};

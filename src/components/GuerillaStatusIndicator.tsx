import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Wifi, Zap, RefreshCw, Volume2, ShieldAlert, Sliders } from 'lucide-react';
import { soundEngine } from '../lib/synth';

export const GuerillaStatusIndicator: React.FC = () => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [rssi, setRssi] = useState(-58);
  const [temp, setTemp] = useState(34.2);
  const [voltage, setVoltage] = useState(3.31);
  const [guerillaMode, setGuerillaMode] = useState<'normal' | 'boost'>('normal');
  const [logs, setLogs] = useState<string[]>([
    'INIT: G-Hardware Node online (ESP32)',
    'NET: WebSocket listening on ws://localhost:3000',
    'SSE: Streams established with AstroMind API',
    'SYS: DIY-SMART-v1.1 firmware active'
  ]);
  const panelRef = useRef<HTMLDivElement>(null);

  // Monitor Custom Events from AstroChat
  useEffect(() => {
    const handleAiLoading = (e: Event) => {
      const customEvent = e as CustomEvent<{ loading: boolean }>;
      if (customEvent.detail) {
        setIsAiLoading(customEvent.detail.loading);
        
        // Append log message on state change
        const now = new Date().toLocaleTimeString();
        if (customEvent.detail.loading) {
          addLog(`[${now}] TX_REQ: Prompt sent to AstroMind...`);
        } else {
          addLog(`[${now}] RX_ACK: Response gathered successfully`);
        }
      }
    };

    window.addEventListener('astro-ai-loading', handleAiLoading);
    return () => {
      window.removeEventListener('astro-ai-loading', handleAiLoading);
    };
  }, []);

  // Simulate real-time continuous WebSockets / telemetry updates
  useEffect(() => {
    const telemetryInterval = setInterval(() => {
      // Random delicate changes to simulate real live hardware measurements
      setRssi(prev => {
        const next = prev + (Math.random() > 0.5 ? 1 : -1);
        return Math.max(-85, Math.min(-45, next));
      });

      setTemp(prev => {
        const delta = (Math.random() - 0.5) * 0.4;
        const target = isAiLoading ? 38.5 : 34.2;
        return parseFloat((prev * 0.9 + target * 0.1 + delta).toFixed(1));
      });

      setVoltage(prev => {
        const delta = (Math.random() - 0.5) * 0.03;
        const target = guerillaMode === 'boost' ? 3.42 : 3.29;
        return parseFloat((prev * 0.85 + target * 0.15 + delta).toFixed(2));
      });

      // Occasional SSE fake stream tick
      if (Math.random() > 0.75) {
        const ticks = [
          'SSE: HEARTBEAT_OK',
          'SYS: Entropy balance in bounds',
          'NET: ws_keepalive ping acknowledged',
          'M_WANDER: Spore drifting simulation running'
        ];
        const now = new Date().toLocaleTimeString();
        const randTick = ticks[Math.floor(Math.random() * ticks.length)];
        addLog(`[${now}] ${randTick}`);
      }
    }, 4000);

    return () => clearInterval(telemetryInterval);
  }, [isAiLoading, guerillaMode]);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev.slice(0, 15)]);
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Click handler for DIY buzzer test
  const triggerBuzzerTest = () => {
    const now = new Date().toLocaleTimeString();
    addLog(`[${now}] DIY_BUZZER: Chirp 868MHz triggered!`);
    
    // Play dual high pitch chirp to mimic hardware piezobuzzer
    soundEngine.init();
    soundEngine.start();
    
    soundEngine.triggerChime(880, 0.15, 0.12);
    setTimeout(() => {
      soundEngine.triggerChime(1318.51, 0.12, 0.12);
    }, 85);
  };

  const toggleGuerillaMode = () => {
    const newMode = guerillaMode === 'normal' ? 'boost' : 'normal';
    setGuerillaMode(newMode);
    const now = new Date().toLocaleTimeString();
    addLog(`[${now}] SYS_MODE: Altered to ${newMode.toUpperCase()}`);
    
    // Play warm tone shift feedback
    soundEngine.init();
    soundEngine.start();
    if (newMode === 'boost') {
      soundEngine.triggerChime(392.00, 0.1, 0.4);
      setTimeout(() => soundEngine.triggerChime(523.25, 0.15, 0.8), 100);
    } else {
      soundEngine.triggerChime(523.25, 0.1, 0.4);
      setTimeout(() => soundEngine.triggerChime(392.00, 0.15, 0.8), 100);
    }
  };

  return (
    <div className="relative inline-flex items-center" ref={panelRef}>
      
      {/* Target Status trigger button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          // Small tactile click feedback synth audio
          soundEngine.init();
          soundEngine.start();
          soundEngine.triggerChime(659.25, 0.1, 0.15); // E5 short click
        }}
        className={`flex items-center gap-2 px-3  h-9 rounded-xl border transition-all text-xs font-mono cursor-pointer select-none ${
          isAiLoading 
            ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' 
            : 'bg-theme-green-subtle/10 border-theme-border text-theme-green hover:bg-theme-green-subtle/25'
        }`}
        aria-label="Guerilla-Hardware link status"
        id="guerilla-led-indicator"
      >
        {/* Glowing flashing hardware LED */}
        <div className="relative flex items-center justify-center">
          <span className={`h-2.5 w-2.5 rounded-full ${
            isAiLoading 
              ? 'bg-amber-400 animate-ping absolute opacity-70' 
              : 'bg-theme-green animate-ping absolute opacity-45'
          }`} />
          <span className={`h-2 w-2 rounded-full relative z-10 transition-colors duration-300 ${
            isAiLoading 
              ? 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' 
              : 'bg-theme-green shadow-[0_0_8px_var(--color-theme-green)]'
          }`} />
        </div>

        <span className="hidden sm:inline font-bold tracking-tight text-[10px] uppercase font-mono">
          {isAiLoading ? 'TX BUSY' : 'G-LINK ACTIVE'}
        </span>
      </button>

      {/* Floating Status dropdown control panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="absolute top-full right-0 mt-3 w-80 bg-zinc-950/98 border border-theme-border rounded-2xl shadow-2xl p-5 overflow-hidden z-[100] backdrop-blur-xl"
          >
            {/* Background design accents */}
            <div className="absolute top-0 right-0 h-24 w-24 bg-theme-green/5 rounded-full blur-2xl pointer-events-none" />

            {/* Header info */}
            <div className="flex items-center justify-between border-b border-theme-border-subtle pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-theme-green" />
                <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">DIY G-Hardware v1.1</span>
              </div>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 roundedbg bg-zinc-900 border border-zinc-800 text-[9px] font-mono font-medium text-zinc-400">
                <Wifi className="w-2.5 h-2.5 text-theme-green shrink-0" />
                <span>SSE LINKED</span>
              </div>
            </div>

            {/* Hardware statistics matrix */}
            <div className="grid grid-cols-3 gap-2.5 mb-4">
              <div className="p-2 bg-zinc-900/50 border border-zinc-800/60 rounded-xl flex flex-col justify-between align-start text-xs">
                <span className="text-[9px] font-mono text-zinc-500 uppercase">RF Link</span>
                <span className="font-mono font-bold text-white mt-1">{rssi} dBm</span>
              </div>
              <div className="p-2 bg-zinc-900/50 border border-zinc-800/60 rounded-xl flex flex-col justify-between align-start text-xs">
                <span className="text-[9px] font-mono text-zinc-500 uppercase">Temp</span>
                <span className="font-mono font-bold mt-1 text-white transition-colors duration-300">
                  {temp}°C
                </span>
              </div>
              <div className="p-2 bg-zinc-900/50 border border-zinc-800/60 rounded-xl flex flex-col justify-between align-start text-xs">
                <span className="text-[9px] font-mono text-zinc-500 uppercase">Input V</span>
                <span className="font-mono font-bold text-white mt-1">{voltage}V</span>
              </div>
            </div>

            {/* SSE Log feed streams */}
            <div className="space-y-1 mb-4">
              <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase">
                <span>WEBSOCKET STATUS FEED:</span>
                <span className="text-theme-green animate-pulse">● STREAMING</span>
              </div>
              <div className="h-28 overflow-y-auto bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-2.5 font-mono text-[9px] text-zinc-400 space-y-1 scrollbar-hide text-left leading-normal select-text">
                {logs.map((log, index) => (
                  <div key={index} className="truncate select-text">
                    <span className="text-theme-green font-semibold">&gt;</span> {log}
                  </div>
                ))}
              </div>
            </div>

            {/* Custom interactive hardware toggles */}
            <div className="flex gap-2 bg-zinc-900/30 border border-zinc-800/50 p-2 rounded-xl">
              <button
                onClick={toggleGuerillaMode}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  guerillaMode === 'boost'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-400'
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                }`}
              >
                <Sliders className="w-3 h-3 shrink-0" />
                <span>{guerillaMode === 'boost' ? 'ESP: BOOST ACTIVE' : 'ESP: DECREASE'}</span>
              </button>

              <button
                onClick={triggerBuzzerTest}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border border-theme-green/30 bg-theme-green-subtle/25 hover:bg-theme-green-low text-theme-green rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer"
              >
                <Volume2 className="w-3 h-3 shrink-0" />
                <span>BUZZER HACK</span>
              </button>
            </div>

            {/* Safety alert message if temperature runs high */}
            {temp > 37.0 && (
              <div className="flex items-center gap-2 mt-3 p-2 bg-amber-500/5 border border-amber-500/20 rounded-xl text-[9px] font-mono text-amber-500">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>WARM CORE: heavy AI token stream payload cooling.</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

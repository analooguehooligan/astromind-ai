import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Zap, 
  Cpu, 
  RefreshCw,
  TrendingUp,
  VolumeX,
  Volume2
} from 'lucide-react';
import { soundEngine } from '../lib/synth';

interface ChaosFluxOverlayProps {
  activeSection: string;
}

// Maps sections to physical chaos coefficients for dynamic rendering transitions
const SECTION_CHAOS_RATIOS: Record<string, number> = {
  home: 0.08,      // Standard baseline
  vision: 0.15,    // Delicate structures
  faq: 0.25,       // Technical questions
  dialogue: 0.65,  // Heated machine debates
  chat: 0.85,      // Neural network calculations
  resonance: 0.92, // Interlacing global signals
  guerilla: 1.10,  // Hardware overrides (DIY Guerilla Mode)
  entropy: 1.35    // Pure physical entropy terminal
};

export const ChaosFluxOverlay: React.FC<ChaosFluxOverlayProps> = ({ activeSection }) => {
  const [entropy, setEntropy] = useState(0.1);
  const [targetEntropy, setTargetEntropy] = useState(0.1);
  const [isSpikeActive, setIsSpikeActive] = useState(false);
  const [displacementScale, setDisplacementScale] = useState(0);
  const [isDiySoundMuted, setIsDiySoundMuted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Rolling array of local measurements for oscilloscope graph visualizer
  const [history, setHistory] = useState<number[]>(() => Array(40).fill(0.1));

  // 1. Smoothly interpolate current entropy toward the active target section ratio
  useEffect(() => {
    const rawRatio = SECTION_CHAOS_RATIOS[activeSection] || 0.1;
    setTargetEntropy(rawRatio);
  }, [activeSection]);

  useEffect(() => {
    let animationFrame: number;
    
    const updateEntropy = () => {
      setEntropy((current) => {
        // Slow spring/damper pull towards target
        const diff = targetEntropy - current;
        const step = diff * 0.04;
        
        // Add tiny ambient organic noise fluctuation (brownian micro-leak)
        const fluctuation = (Math.random() - 0.5) * 0.006;
        let next = current + step + fluctuation;
        
        // Keep in bounds
        if (next < 0.02) next = 0.02;
        if (isSpikeActive) {
          next = Math.max(1.5, next); // Stay extremely high during spikes
        }
        
        return parseFloat(next.toFixed(4));
      });

      animationFrame = requestAnimationFrame(updateEntropy);
    };

    animationFrame = requestAnimationFrame(updateEntropy);
    return () => cancelAnimationFrame(animationFrame);
  }, [targetEntropy, isSpikeActive]);

  // Sync synthesizer general mood with current intensity level
  useEffect(() => {
    if (entropy > 0.85) {
      soundEngine.setMood('chaos');
    } else if (entropy > 0.5) {
      soundEngine.setMood('collective');
    } else if (entropy > 0.2) {
      soundEngine.setMood('organic');
    } else {
      soundEngine.setMood('idle');
    }
  }, [entropy]);

  // 2. Continuous displacement distortion computation based on entropy level (FeDisplacement scale)
  useEffect(() => {
    let timing: any;
    
    const jitterCycle = () => {
      // Scale is larger at higher entropy
      const baseJitter = entropy * 4.8;
      
      // Calculate randomized jitter amplitude spasm representation
      const randomSpike = Math.random() < (0.12 * entropy) ? Math.random() * 8.5 : 0;
      const finalScale = isSpikeActive 
        ? 15.0 + Math.random() * 8.0 
        : baseJitter + randomSpike;

      setDisplacementScale(finalScale);

      // Periodic micro-chimes triggered automatically if user spends time in entropic spots
      if (!isDiySoundMuted && Math.random() < 0.028 * entropy) {
        const tones = [261.63, 293.66, 311.13, 349.23, 392.00, 415.30, 466.16, 523.25];
        const randomTone = tones[Math.floor(Math.random() * tones.length)];
        const volumeFactor = Math.min(0.2, 0.05 + entropy * 0.08);
        soundEngine.init();
        soundEngine.start();
        soundEngine.triggerChime(randomTone, volumeFactor, 1.8 + entropy * 1.5);
      }

      // Loop rapidly for organic flickering
      timing = setTimeout(jitterCycle, 40 + Math.random() * 120);
    };

    timing = setTimeout(jitterCycle, 50);
    return () => clearTimeout(timing);
  }, [entropy, isSpikeActive, isDiySoundMuted]);

  // 3. Roll history for analog oscilloscope graph
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory((prev) => {
        // Add current value with a slight noise variance
        const noise = (Math.random() - 0.5) * 0.1;
        const score = Math.max(0.01, Math.min(2.0, entropy + noise));
        return [...prev.slice(1), score];
      });
    }, 180);

    return () => clearInterval(interval);
  }, [entropy]);

  // 4. Particle canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Handle viewport resize representation
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    // Fine microscopic particles
    interface ChaosParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      phase: number;
      val: number;
    }

    const particleCount = 45;
    const particles: ChaosParticle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 1.8 + 0.5,
        phase: Math.random() * Math.PI * 2,
        val: Math.random()
      });
    }

    let animationId: number;

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);

      // We define particle properties that scale directly with active entropy severity
      const scalar = entropy; // [0.08 - 1.35]
      const speedMultiplier = 0.5 + scalar * 3.5;
      const jitterFactor = scalar * 2.5;

      particles.forEach((p) => {
        // Move particle
        p.phase += 0.03 * speedMultiplier;
        
        // Base movement vector
        p.x += p.vx * speedMultiplier;
        p.y += p.vy * speedMultiplier;

        // Apply chaotic Brownian jitter displacement
        if (scalar > 0.4) {
          p.x += (Math.random() - 0.5) * jitterFactor;
          p.y += (Math.random() - 0.5) * jitterFactor;
        }

        // Boundary wrapping
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Render particle with fine bioluminecent glow line under active speed
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.0 + Math.sin(p.phase) * 0.25), 0, Math.PI * 2);
        
        const alpha = 0.06 + Math.min(0.65, scalar * 0.35);
        ctx.globalAlpha = alpha;
        
        // Change color slightly representation: green to subtle red-orange under heavy entropy
        if (scalar > 0.9) {
          ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`; // entropic warning color
        } else {
          ctx.fillStyle = `rgba(122, 158, 107, ${alpha})`; // original chlorophyll green
        }
        
        ctx.fill();

        // Connect particles near each other to resemble a sparse digital neural mesh
        for (let j = 0; j < particles.length; j++) {
          const p2 = particles[j];
          if (p === p2) continue;
          
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          const threshold = 110 + (scalar * 40); // larger bonds at greater entropy

          if (dist < threshold) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            
            // Render denser wires near central focal active points
            ctx.strokeStyle = scalar > 0.9 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(122, 158, 107, 0.4)';
            ctx.lineWidth = (1 - dist / threshold) * (0.6 + scalar * 0.8);
            ctx.globalAlpha = (1 - dist / threshold) * 0.08 * (0.5 + scalar);
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(drawParticles);
    };

    drawParticles();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [entropy]);

  // 5. Trigger a sudden visual physical entropy spike
  const triggerChaosSpike = () => {
    if (isSpikeActive) return;

    setIsSpikeActive(true);
    
    // Play an eerie high dissonant sweep
    soundEngine.init();
    soundEngine.start();
    
    if (!isDiySoundMuted) {
      soundEngine.setMood('chaos');
      // Sweep multiple tones
      soundEngine.triggerChime(110.00, 0.25, 4.0); // Low Root A2 feed
      setTimeout(() => soundEngine.triggerChime(165.00, 0.20, 3.5), 100);
      setTimeout(() => soundEngine.triggerChime(221.00, 0.18, 3.0), 200); // detuned
      setTimeout(() => soundEngine.triggerChime(370.00, 0.15, 2.5), 300); // F#4
      setTimeout(() => soundEngine.triggerChime(666.00, 0.30, 2.0), 400); // 666Hz pure dissonant spike
    }

    // Decays back to normal background levels after a dramatic visual seizure
    setTimeout(() => {
      setIsSpikeActive(false);
      soundEngine.setMood('organic');
    }, 2800);
  };

  return (
    <>
      {/* Dynamic full page screen scale displacement filter definitions */}
      <svg className="fixed top-0 left-0 w-0 h-0 pointer-events-none select-none z-[-50] opacity-0">
        <defs>
          <filter id="chaos-flux-distortion">
            {/* Fractal noise generate */}
            <feTurbulence
              type="fractalNoise"
              baseFrequency={isSpikeActive ? "0.08 0.15" : `${0.005 + entropy * 0.012} ${0.005 + entropy * 0.006}`}
              numOctaves="2"
              result="turbulence"
            />
            {/* Displace SourceGraphic mapped pixels according inside colors */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale={isSpikeActive ? 22 : displacementScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Global Particle Overlay canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[5] mix-blend-screen opacity-70"
      />

      {/* Apply filter dynamically into content tags on this selector hook */}
      <style>{`
        /* Target sections to receive screen space displacement jitter based on current entropy */
        section {
          filter: ${displacementScale > 1.2 ? `url(#chaos-flux-distortion)` : 'none'};
          transition: filter 0.1s ease-out;
        }
        
        /* Specific elements have micro-jitter applied natively at peak intensities */
        .entropy-jitter-title {
          transform: translate(
            ${displacementScale > 5.0 ? `${(Math.random() - 0.5) * (displacementScale * 0.35)}px` : '0px'}, 
            ${displacementScale > 5.0 ? `${(Math.random() - 0.5) * (displacementScale * 0.35)}px` : '0px'}
          );
        }
      `}</style>

      {/* Embedded DIY Controller Panel */}
      <div className="fixed bottom-24 right-8 z-[150] select-none font-mono">
        <div className="relative">
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 15 }}
                className="absolute bottom-full right-0 mb-3 w-64 bg-zinc-950/98 border border-theme-border rounded-2xl shadow-2xl p-4 text-xs space-y-3"
              >
                {/* Header title */}
                <div className="flex items-center justify-between border-b border-theme-border-subtle pb-2">
                  <div className="flex items-center gap-1.5 text-theme-green">
                    <Flame className="w-4 h-4 animate-pulse shrink-0" />
                    <span className="font-bold uppercase text-[10px]">Chaos Flux Core</span>
                  </div>
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-500 font-mono">
                    DIY-SMART-v1.1
                  </span>
                </div>

                {/* Dial meter */}
                <div className="py-1">
                  <div className="flex justify-between text-[9px] text-zinc-500 font-mono uppercase mb-1">
                    <span>Entropic Severity</span>
                    <span className={entropy > 0.9 ? 'text-rose-500 font-bold' : 'text-theme-green font-bold'}>
                      {isSpikeActive ? 'OVERFLOW (MAX)' : `${(entropy * 100).toFixed(0)}% JITTER`}
                    </span>
                  </div>
                  
                  {/* Visual gauge bar */}
                  <div className="h-2 w-full bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden flex p-0.5">
                    <motion.div 
                      animate={{ width: isSpikeActive ? '100%' : `${Math.min(100, entropy * 75)}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${entropy > 0.9 ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-theme-green'}`} 
                    />
                  </div>
                </div>

                {/* Simulated live Oscilloscope graph */}
                <div className="space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase">Fluctuating Wavefront:</span>
                  <div className="h-12 bg-zinc-900/90 border border-zinc-800/80 rounded-lg overflow-hidden relative flex items-end">
                    <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                      <path
                        fill="none"
                        stroke={entropy > 0.9 ? "#ef4444" : "#7a9e6b"}
                        strokeWidth="1.2"
                        d={`M ${history.map((val, i) => `${(i / (history.length - 1)) * 100},${40 - (val / 1.5) * 35}`).join(' L ')}`}
                      />
                    </svg>
                  </div>
                </div>

                {/* Dynamic details */}
                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-zinc-400">
                  <div className="p-1 px-1.5 bg-zinc-900 rounded border border-zinc-800/50">
                    <span className="text-zinc-600">Active Node:</span>
                    <p className="font-bold truncate text-white">{activeSection.toUpperCase()}</p>
                  </div>
                  <div className="p-1 px-1.5 bg-zinc-900 rounded border border-zinc-800/50">
                    <span className="text-zinc-600">Strain rate:</span>
                    <p className="font-bold text-white">{(displacementScale * 10).toFixed(1)} ms</p>
                  </div>
                </div>

                {/* Custom controls */}
                <div className="flex gap-1.5 pt-1">
                  <button
                    onClick={triggerChaosSpike}
                    disabled={isSpikeActive}
                    className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      isSpikeActive 
                        ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400 animate-pulse' 
                        : 'bg-theme-green text-zinc-950 hover:scale-105 active:scale-95 shadow-md shadow-theme-green/10'
                    }`}
                  >
                    <Zap className="w-2.5 h-2.5" />
                    <span>Spike Spasm</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsDiySoundMuted(!isDiySoundMuted);
                      soundEngine.init();
                      soundEngine.start();
                      soundEngine.triggerChime(660, 0.1, 0.1);
                    }}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                    aria-label="Toggle Sound"
                  >
                    {isDiySoundMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-zinc-400" />}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Trigger button */}
          <button
            onClick={() => {
              setIsOpen(!isOpen);
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(isOpen ? 330 : 440, 0.1, 0.2);
            }}
            className={`shadow-2xl rounded-full p-3 border transition-all duration-300 flex items-center justify-center cursor-pointer select-none relative ${
              isOpen 
                ? 'bg-zinc-950 border-theme-green text-theme-green scale-105' 
                : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-theme-green hover:border-theme-green'
            }`}
            title="Chaos Flux Engine Override UI"
          >
            {/* Small flashing beacon ring inside bottom trigger */}
            <AnimatePresence>
              {entropy > 0.6 && (
                <span className="absolute -inset-0.5 rounded-full border border-theme-green/40 animate-ping opacity-70 pointer-events-none" />
              )}
            </AnimatePresence>
            <TrendingUp className={`w-5 h-5 ${isSpikeActive ? 'animate-bounce text-rose-500' : ''}`} />
          </button>
        </div>
      </div>
    </>
  );
};

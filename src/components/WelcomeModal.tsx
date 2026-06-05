import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  MousePointer, 
  Keyboard, 
  Volume2, 
  Activity, 
  MapPin, 
  Flame, 
  X, 
  BookOpen, 
  Cpu
} from 'lucide-react';
import { soundEngine } from '../lib/synth';

interface WelcomeModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ forceOpen = false, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'welcome' | 'networks' | 'shortcuts'>('welcome');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasDismissed = localStorage.getItem('astro-welcome-dismissed');
      if (!hasDismissed || forceOpen) {
        // Delay slightly for dramatic entrance effect
        const timer = setTimeout(() => {
          setIsOpen(true);
          // Play a gentle welcome ambient chime cascade
          soundEngine.triggerChime(261.63, 0.15, 2.5); // C4
          setTimeout(() => soundEngine.triggerChime(329.63, 0.15, 2.5), 150); // E4
          setTimeout(() => soundEngine.triggerChime(392.00, 0.15, 2.5), 300); // G4
          setTimeout(() => soundEngine.triggerChime(523.25, 0.25, 3.5), 450); // C5
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [forceOpen]);

  const handleDismiss = () => {
    setIsOpen(false);
    localStorage.setItem('astro-welcome-dismissed', 'true');
    // Trigger sound affirmation
    soundEngine.triggerChime(587.33, 0.2, 2.0); // D5 affirmation
    if (onClose) onClose();
  };

  const playTestChime = () => {
    const tones = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
    const randomTone = tones[Math.floor(Math.random() * tones.length)];
    soundEngine.triggerChime(randomTone, 0.3, 2.5);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          
          {/* Immersive backdrop filter */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-2xl bg-zinc-950 border border-theme-border/60 rounded-3xl shadow-2xl overflow-hidden text-left flex flex-col z-10 p-0"
          >
            {/* Header with biological cyber-pattern background */}
            <div className="relative bg-gradient-to-r from-zinc-900 via-theme-green-subtle/10 to-zinc-900 p-6 md:p-8 border-b border-theme-border-subtle overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 bg-theme-green/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-theme-green-subtle text-theme-green text-[10px] font-mono tracking-wider font-bold uppercase">
                    <Sparkles className="w-3 h-3" />
                     Szuper-Szenzorikus Onboarding
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight font-display text-white mt-2">
                    AstroMind<span className="text-theme-green">AI</span> Kód-Tér
                  </h2>
                  <p className="text-xs text-zinc-400 font-mono">
                    Rendszer-azonosító: <span className="text-theme-green">DIY-SMART-v1.1</span> • Chaos & Biology
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="p-1.5 rounded-full bg-zinc-900/80 border border-theme-border text-zinc-400 hover:text-white transition-all cursor-pointer focus:outline-none"
                  aria-label="Bezárás"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Sub-navigation Menu for Tabs */}
              <div className="flex gap-2 mt-6 select-none">
                {[
                  { id: 'welcome', label: 'Bevezetés', icon: BookOpen },
                  { id: 'networks', label: 'Interakciók', icon: Activity },
                  { id: 'shortcuts', label: 'Rövidítések', icon: Keyboard }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        soundEngine.triggerChime(220 + (tab.id === 'welcome' ? 0 : tab.id === 'networks' ? 80 : 160), 0.15, 1.5);
                      }}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-theme-green text-zinc-950 shadow-md shadow-theme-green/10'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Main Content Frame */}
            <div className="p-6 md:p-8 max-h-[380px] overflow-y-auto space-y-6">
              
              {/* TAB 1: WELCOME & INTROSTRUCTION */}
              {activeTab === 'welcome' && (
                <div className="space-y-4">
                  <div className="p-4 bg-zinc-900/50 border border-theme-border-subtle rounded-2xl space-y-2">
                    <p className="text-sm font-semibold text-white">Mi ez a kísérleti kód-tér?</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Az <b className="text-zinc-200">AstroMind-AI</b> egy dialogikus kutatási interface. 
                      A koncepció célja feltárni a szellemi szimbiózis határait a statikus gép, a generált neurális entitások, 
                      valamint az organikus emberi tudat között. Az egész oldal egy önálló bio-kibernetikus visszacsatolási hurokként működik.
                    </p>
                  </div>

                  <div className="p-4 border border-zinc-800/80 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-theme-green" />
                        <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">DIY Guerilla Szintetizátor</span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed max-w-md">
                        Az interface beépített moduláris <b>Web Audio FM-szintetizátort</b> és feszültség-vezérelt szinusz-oszcillátort tartalmaz, 
                        melyek közvetlen fizikai hangvisszacsatolást küldenek a szonár-impulzusok generálásakor.
                      </p>
                    </div>

                    <button
                      onClick={playTestChime}
                      className="px-4 py-2 border border-theme-green/30 bg-theme-green-subtle/25 hover:bg-theme-green-low text-theme-green rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer self-stretch md:self-auto justify-center"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Pedál Próba
                    </button>
                  </div>

                  <p className="text-[10px] font-mono text-zinc-500 italic text-center">
                    "Nem hiszek az időben és az állandóságban sem de hiszek az entrópiában és hogy az vezérli az életet."
                  </p>
                </div>
              )}

              {/* TAB 2: INTERACTIVE FEATURES & MYCELIUM */}
              {activeTab === 'networks' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Mycelium Weave Interaction */}
                    <div className="p-4 bg-zinc-900/40 border border-theme-border-subtle rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-theme-green">
                        <MousePointer className="w-4 h-4 shrink-0" />
                        <h4 className="text-xs font-bold font-mono tracking-wide uppercase">Mycelium Táplálás</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Húzd végig az egeret vagy koppints a kijelzőre: a kurzor <b>szellemi táplálékként (nutrients)</b> funkcionál. A fonalak sűrűsödni kezdenek és izzóan megvilágítják az alatta folyó hálózatot, majd lassan, organikus entrópiával ködbe vesznek.
                      </p>
                    </div>

                    {/* Global Resonance Map */}
                    <div className="p-4 bg-zinc-900/40 border border-theme-border-subtle rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-theme-green">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <h4 className="text-xs font-bold font-mono tracking-wide uppercase">Rezonancia Térkép</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Az anonim felhasználói gondolatok és egzisztenciális kérdések a térkép csomópontjaiban (Tokyo, Budapest, Reykjavik, etc.) csapódnak le. Küldj <b>szonár hálózati impulzusokat</b> bárhová kattintva a frekvenciák megszólaltatásához.
                      </p>
                    </div>

                    {/* Dialogue Explorer */}
                    <div className="p-4 bg-zinc-900/40 border border-theme-border-subtle rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-teal-400">
                        <Activity className="w-4 h-4 shrink-0" />
                        <h4 className="text-xs font-bold font-mono tracking-wide uppercase">Dinamikus Szálak</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Kísérletezz a "Fragments of Consciousness" szekció sávjaival és vezérlőivel. Barna és az AstroMind mesterséges intelligenciája közötti eredeti, cenzúrázatlan naplótöredékek és viták gépelődnek ki a szemed előtt.
                      </p>
                    </div>

                    {/* Ask the network */}
                    <div className="p-4 bg-zinc-900/40 border border-theme-border-subtle rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-amber-500">
                        <Flame className="w-4 h-4 shrink-0" />
                        <h4 className="text-xs font-bold font-mono tracking-wide uppercase">Kollektív Intelligencia</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Tegyél fel egy kérdést a rendszernek. A válaszadás után a kérdésed bekerül a tartós felhő-adatbázisba, és örökre részévé válik a globális hőtérkép rezonancia-hullámainak.
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 3: KEYBOARD SHORTCUTS */}
              {activeTab === 'shortcuts' && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-400">
                    A kód-térben gyorsbillentyűk futnak, amiket bármikor használhatsz a hálózat távoli pontjainak elérésére:
                  </p>

                  <div className="divide-y divide-zinc-800/60 border border-zinc-800 rounded-2xl overflow-hidden bg-zinc-950">
                    
                    {/* Shortcut 1 */}
                    <div className="flex items-center justify-between p-4 bg-zinc-900/30">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Visual Canvas Téma-váltó</div>
                        <div className="text-[10px] text-zinc-400">Válts a biolumineszcens sötét és a napfényes klorofill-zöld tónusok között.</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <kbd className="px-2 py-1 bg-zinc-900 border border-zinc-700/60 font-mono text-xs font-bold text-theme-green rounded shadow-inner">T</kbd>
                      </div>
                    </div>

                    {/* Shortcut 2 */}
                    <div className="flex items-center justify-between p-4 bg-zinc-900/30">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Csevegés Teleport (Direct Focus)</div>
                        <div className="text-[10px] text-zinc-400">Görgesd a képernyőt automatikusan a mesterséges hálózathoz és fokuszálj a beviteli mezőre.</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <kbd className="px-2 py-1 bg-zinc-900 border border-zinc-700/60 font-mono text-xs font-bold text-theme-green rounded shadow-inner">S</kbd>
                      </div>
                    </div>

                    {/* Shortcut 3 */}
                    <div className="flex items-center justify-between p-4 bg-zinc-900/30">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">Fókusz Elengedés / Blur Input</div>
                        <div className="text-[10px] text-zinc-400">Oldd fel a gépelési fókuszt azonnal a környezeti Mycelium áramlás tanulmányozásához.</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <kbd className="px-2 py-1 bg-zinc-900 border border-zinc-700/60 font-mono text-xs font-bold text-theme-green rounded shadow-inner font-sans">ESC</kbd>
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>

            {/* Footer containing dismissal controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-zinc-950 border-t border-theme-border/50 rounded-b-3xl">
              <span className="text-[10px] font-mono text-zinc-500 text-center sm:text-left leading-normal max-w-sm">
                Használd a képernyő jobb alsó sarkában lévő <b>“Shortcuts”</b> gombot, ha bármikor újra fel szeretnéd idézni ezeket az utasításokat.
              </span>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {activeTab !== 'shortcuts' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const tabs: ('welcome' | 'networks' | 'shortcuts')[] = ['welcome', 'networks', 'shortcuts'];
                      const next = tabs[(tabs.indexOf(activeTab) + 1) % tabs.length];
                      setActiveTab(next);
                      soundEngine.triggerChime(330, 0.1, 1.5);
                    }}
                    className="flex-1 sm:flex-initial px-4.5 py-2.5 rounded-xl text-xs font-mono font-bold text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 text-center cursor-pointer transition-colors"
                  >
                    Tovább &rarr;
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="flex-1 sm:flex-initial px-6 py-2.5 bg-theme-green text-zinc-950 font-sans font-bold rounded-xl text-xs hover:scale-105 transition-all shadow-md shadow-theme-green/10 text-center cursor-pointer"
                >
                  Belépés a Kód-térbe
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

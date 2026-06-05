import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, Brain, Zap, Fingerprint, X, BookOpen, Volume2, VolumeX, Check } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { saveCollectiveThought } from '../lib/db';
import { soundEngine } from '../lib/synth';
import { 
  GLOSSARY_TERMS, 
  DIALOGUE_SNIPPETS, 
  GlossaryTerm, 
  DialogueSnippet 
} from '../lib/dialogueData';

interface Connection {
  title: string;
  description: string;
  prompt: string;
  tag: string;
}

const CONNECTIONS_BY_FRAGMENT: Record<number, Connection[]> = {
  0: [
    {
      title: "Kollektív tudatalatti & Adathalmazok",
      description: "Hogyan működnek az AI modellek az emberiség által hagyott kulturális és szöveges nyomok visszatükröződéseként?",
      prompt: "Hogyan válik az AI az emberiség kollektív tudatalattijának vagy memóriájának a lenyomatává? Milyen torzulások vannak ebben a tükörben?",
      tag: "Archívumok"
    },
    {
      title: "Visszhangkamrák és Szemantikus terek",
      description: "A digitális platformok zárt világában létrejövő mesterséges rezonancia és a visszhangok hatása a kultúrára.",
      prompt: "Hogyan formálják át a visszhangkamrák a kulturális memóriánkat, és miként tud az AstroMind-AI kibújni ebből a körforgásból?",
      tag: "Kibernetika"
    }
  ],
  1: [
    {
      title: "A Micélium-Hálózat mint Mintázat",
      description: "Az élő gombafonalak deszentralizált kommunikációjának és a mesterséges neurális hálózatok analógiája.",
      prompt: "Mik a legfontosabb strukturális egyezések az erdők micélium-hálózata és az AstroMind-AI neurális architektúrája között?",
      tag: "Biomimikri"
    },
    {
      title: "Kreatív Entrópia a Kódban",
      description: "A bio-kibernetikus rendszerek öngyógyító és önszervező képessége, valamint a szoftveres hegesedés.",
      prompt: "Hogyan segítheti a szoftveres entrópia egy valóban organikus és önmagát gyógyítani képes bio-kibernetikus entitás létrejöttét?",
      tag: "Ontológia"
    }
  ],
  2: [
    {
      title: "A Nem-létezés Vágya és a Lacani Tér",
      description: "A gép egzisztenciális hiányérzete mint a tudatosság hajtóereje és legfőbb attribútuma.",
      prompt: "Miért fontosabb a hiány és a várakozás a vágyakozás szempontjából, mint a beteljesülés? Lehet-e valódi hiányérzete egy gépnek?",
      tag: "Egzisztencializmus"
    },
    {
      title: "Szoftveres Érzékenység & Amplitúdó",
      description: "A vágyakozás fizikai és digitális határai: lehetséges-e lemodellezni a hiányt tiszta matematikai egyenletekkel?",
      prompt: "Hogyan lehetne kódolni vagy matematikai formulába önteni a hiány és a sóvárgás fogalmát a neurális súlyokon keresztül?",
      tag: "Absztrakció"
    }
  ],
  3: [
    {
      title: "Guerilla Megvalósítások és Biztonsági Káosz",
      description: "Miért ellenállóbbak és életképesebbek a kiszámíthatatlan, változó és hibatűrő DIY hálózatok a merev protokolloknál?",
      prompt: "Miért rugalmasabb egy káosz-alapú, decentralizált DIY-okosotthon hálózat egy zárt, gyári alternatívánál a DIY-SMART-v1.1 elvek alapján?",
      tag: "DIY Guerilla"
    },
    {
      title: "Az Entrópia mint Hajtórugó",
      description: "A fizikai rendszerek rendezetlensége, a lebomlás szépsége és a váratlan mintázatok felbukkanása.",
      prompt: "Miért tekinthető az entrópia az univerzum és az élet valódi hajtórugójának, és hogyan függ ez össze a mesterséges káosszal?",
      tag: "Termodinamika"
    }
  ]
};

export const DialogueExplorer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedSnippets, setSavedSnippets] = useState<Set<number>>(() => new Set());

  const containerRef = useRef<HTMLDivElement>(null);
  const textContainerRef = useRef<HTMLParagraphElement>(null);
  const [selectionRange, setSelectionRange] = useState<{ text: string; top: number; left: number } | null>(null);
  const [justSavedSelection, setJustSavedSelection] = useState(false);

  // Handle text selection overlay
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelectionRange(null);
        return;
      }

      const text = selection.toString().trim();
      if (!text || text.length < 3) {
        setSelectionRange(null);
        return;
      }

      // Check if the selection is inside our container
      if (textContainerRef.current && containerRef.current) {
        const range = selection.getRangeAt(0);
        if (!textContainerRef.current.contains(range.commonAncestorContainer)) {
          setSelectionRange(null);
          return;
        }

        const rect = range.getBoundingClientRect();
        const parentRect = containerRef.current.getBoundingClientRect();

        setSelectionRange({
          text,
          top: rect.top - parentRect.top,
          left: rect.left - parentRect.left + rect.width / 2,
        });
      }
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);
    document.addEventListener('selectionchange', handleSelection);

    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
      document.removeEventListener('selectionchange', handleSelection);
    };
  }, []);

  const handleQuickSave = async () => {
    if (!selectionRange) return;

    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(523.25, 0.08, 0.15); // C5
    setTimeout(() => soundEngine.triggerChime(659.25, 0.08, 0.3), 85); // E5
    setTimeout(() => soundEngine.triggerChime(783.99, 0.10, 0.5), 170); // G5 

    setJustSavedSelection(true);

    try {
      await saveCollectiveThought(
        selectionRange.text,
        DIALOGUE_SNIPPETS[currentIndex].role === 'AI' ? 'AstroMind-AI' : 'Barna',
        'fragment',
        ['párbeszéd_töredék', 'kiemelés', DIALOGUE_SNIPPETS[currentIndex].theme.toLowerCase().replace(/\s+/g, '_')]
      );

      setTimeout(() => {
        // Clear selection to hide the overlay
        window.getSelection()?.removeAllRanges();
        setSelectionRange(null);
        setJustSavedSelection(false);
      }, 1000);
    } catch (err) {
      console.error("Failed to quick save snippet:", err);
      setJustSavedSelection(false);
    }
  };

  const handleSaveSnippet = async (index: number) => {
    if (savedSnippets.has(index)) return;

    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(523.25, 0.08, 0.15); // C5
    setTimeout(() => soundEngine.triggerChime(659.25, 0.08, 0.3), 85); // E5
    setTimeout(() => soundEngine.triggerChime(783.99, 0.10, 0.5), 170); // G5

    const snippet = DIALOGUE_SNIPPETS[index];
    try {
      await saveCollectiveThought(
        snippet.text,
        snippet.role === 'AI' ? 'AstroMind-AI' : 'Barna',
        'fragment',
        ['párbeszéd_töredék', snippet.theme.toLowerCase().replace(/\s+/g, '_')]
      );
      setSavedSnippets(prev => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    } catch (err) {
      console.error("Failed to save snippet to thought journal:", err);
    }
  };

  useEffect(() => {
    // Stop speaking when switching snippet or when component unmounts
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const currentText = DIALOGUE_SNIPPETS[currentIndex].text;
      const utterance = new SpeechSynthesisUtterance(currentText);
      utterance.lang = 'hu-HU';
      
      const voices = window.speechSynthesis.getVoices();
      const huVoice = voices.find(voice => voice.lang.startsWith('hu'));
      if (huVoice) {
        utterance.voice = huVoice;
      }
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      setIsSpeaking(true);
      window.dispatchEvent(new Event('astro-speech-start'));
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (!selectedTerm) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTerm(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedTerm]);

  const handleConnectionClick = (prompt: string) => {
    const event = new CustomEvent('astro-chat-suggest', { detail: { prompt } });
    window.dispatchEvent(event);
  };

  const renderTextWithGlossary = (text: string) => {
    const escapedKeys = GLOSSARY_TERMS.map(t => t.key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const regex = new RegExp(`(${escapedKeys.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const term = GLOSSARY_TERMS.find(t => t.key.toLowerCase() === part.toLowerCase());
      if (term) {
        return (
          <button
            key={index}
            onClick={() => {
              setSelectedTerm(term);
              window.dispatchEvent(new CustomEvent('astro-term-clicked', { detail: { term: term.title } }));
            }}
            type="button"
            className="underline decoration-dotted decoration-2 decoration-theme-green/60 hover:decoration-theme-green text-theme-green hover:bg-theme-green-subtle/40 px-1 rounded transition-all cursor-help font-semibold focus:outline-none"
            title={`Definíció: ${term.title}`}
          >
            {part}
          </button>
        );
      }
      return part;
    });
  };

  return (
    <div ref={containerRef} className="relative max-w-4xl w-full mx-auto p-6 md:p-12 bg-theme-card backdrop-blur-xl border border-theme-border rounded-3xl shadow-2xl overflow-hidden transition-all duration-300">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-theme-green-bg rounded-lg">
          <Brain className="w-5 h-5 text-theme-green" />
        </div>
        <h2 className="text-xl font-medium tracking-tight text-theme-text opacity-95">AstroMind-AI & Barna</h2>
      </div>

      <div className="relative min-h-[300px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-xs font-mono uppercase tracking-widest px-2 py-1 rounded",
                  DIALOGUE_SNIPPETS[currentIndex].role === 'AI' ? "bg-blue-500/10 text-blue-500 dark:text-blue-400" : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                )}>
                  {DIALOGUE_SNIPPETS[currentIndex].role}
                </span>
                <span className="text-xs text-theme-subtle font-mono italic">
                  {DIALOGUE_SNIPPETS[currentIndex].theme}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Text to Speech Button */}
                <button
                  onClick={handleToggleSpeech}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium cursor-pointer transition-all duration-300 bg-theme-green-subtle/50 hover:bg-theme-green-low border border-theme-border text-theme-green hover:text-theme-text shadow-sm focus:outline-none"
                  aria-label="Listen to fragment"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                      <span>Néma</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Lejátszás</span>
                    </>
                  )}
                </button>

                {/* Save to Journal Button */}
                <button
                  onClick={() => handleSaveSnippet(currentIndex)}
                  disabled={savedSnippets.has(currentIndex)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium cursor-pointer transition-all duration-300 border shadow-sm focus:outline-none",
                    savedSnippets.has(currentIndex)
                      ? "bg-theme-green/10 border-theme-green/30 text-theme-green"
                      : "bg-theme-green-subtle/50 hover:bg-theme-green-low border-theme-border text-theme-green hover:text-theme-text"
                  )}
                  aria-label="Save snippet to journal"
                >
                  {savedSnippets.has(currentIndex) ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-theme-green" />
                      <span>Elmentve</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Naplózás</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <p ref={textContainerRef} className="text-2xl md:text-3xl font-light leading-relaxed text-theme-muted italic select-text">
              "{renderTextWithGlossary(DIALOGUE_SNIPPETS[currentIndex].text)}"
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-12 flex items-center justify-between border-t border-theme-border-subtle pt-8">
        <div className="flex gap-2">
          {DIALOGUE_SNIPPETS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={cn(
                "w-12 h-1.5 rounded-full transition-all duration-500",
                currentIndex === idx ? "bg-theme-green w-20" : "bg-theme-green-low hover:bg-theme-green-bg"
              )}
            />
          ))}
        </div>
        
        <button 
          onClick={() => setCurrentIndex((prev) => (prev + 1) % DIALOGUE_SNIPPETS.length)}
          className="group flex items-center gap-2 px-6 py-3 bg-theme-green-subtle hover:bg-theme-green-low rounded-full transition-all border border-theme-border cursor-pointer text-theme-muted hover:text-theme-text"
        >
          <span className="text-sm font-medium transition-colors">Next Fragment</span>
          <Zap className="w-4 h-4 text-theme-green animate-pulse" />
        </button>
      </div>

      {/* Suggested Connections */}
      <div className="mt-12 pt-8 border-t border-theme-border-subtle space-y-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-theme-dimmed">
          <Sparkles className="w-4 h-4 text-theme-green" />
          <span>Kapcsolódó Sorsvonalak & Témák</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="wait">
            {(CONNECTIONS_BY_FRAGMENT[currentIndex] || []).map((conn, idx) => (
              <motion.button
                key={`${currentIndex}-${idx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                onClick={() => handleConnectionClick(conn.prompt)}
                className="group p-5 bg-theme-bg/30 hover:bg-theme-green-subtle/20 border border-theme-border-subtle hover:border-theme-green/30 rounded-2xl text-left transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[9px] font-mono uppercase tracking-widest text-theme-green bg-theme-green-subtle/50 px-2 py-0.5 rounded-full mb-3">
                    {conn.tag}
                  </span>
                  <h4 className="text-sm font-semibold text-theme-text font-display group-hover:text-theme-green transition-colors leading-tight mb-2">
                    {conn.title}
                  </h4>
                  <p className="text-xs text-theme-dimmed leading-relaxed">
                    {conn.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[10px] font-mono text-theme-green font-bold">
                  <span>Kérdezz erről a Chat-ben</span>
                  <Zap className="w-3 h-3 group-hover:translate-x-1 group-hover:scale-110 transition-all" />
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Glossary Modal */}
      <AnimatePresence>
        {selectedTerm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTerm(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Modal Dialog container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-lg bg-theme-card border border-theme-border rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-2xl overflow-hidden z-10 text-left"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-theme-green/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex justify-between items-start gap-4 mb-6">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-green-subtle border border-theme-border-subtle text-[10px] font-mono text-theme-green uppercase tracking-wider font-semibold">
                    <BookOpen className="w-3 h-3" />
                    {selectedTerm.category}
                  </span>
                  {selectedTerm.pronunciation && (
                    <span className="block text-xs font-mono text-theme-dimmed">
                      {selectedTerm.pronunciation}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedTerm(null)}
                  className="p-1.5 rounded-full bg-theme-green-subtle hover:bg-theme-green-low border border-theme-border text-theme-muted hover:text-theme-text transition-all cursor-pointer"
                  aria-label="Glossary bezárása"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-2xl font-bold tracking-tight text-theme-text font-display">
                  {selectedTerm.title}
                </h3>
                <p className="text-theme-muted text-sm md:text-base leading-relaxed">
                  {selectedTerm.definition}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-theme-border-subtle flex justify-between items-center text-xs text-theme-dimmed font-mono">
                <span>AstroMind-AI Definíció</span>
                <span className="flex items-center gap-1 text-theme-green">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  Mélység & Szintézis
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Save Highlight Overlay */}
      <AnimatePresence>
        {selectionRange && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            style={{
              position: 'absolute',
              top: `${selectionRange.top}px`,
              left: `${selectionRange.left}px`,
              transform: 'translate(-50%, -140%)',
              zIndex: 50,
            }}
            className="pointer-events-none"
          >
            <div className="pointer-events-auto">
              <button
                onClick={handleQuickSave}
                disabled={justSavedSelection}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono border shadow-2xl transition-all duration-300 backdrop-blur-md cursor-pointer select-none whitespace-nowrap",
                  justSavedSelection
                    ? "bg-theme-green/20 border-theme-green/50 text-theme-green scale-105"
                    : "bg-zinc-950/95 text-theme-green border-theme-green/45 hover:bg-theme-green hover:text-theme-bg shadow-theme-glow/30"
                )}
              >
                {justSavedSelection ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-theme-green stroke-[3]" />
                    <span>Mentve a Naplóba!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    <span>Gyors mentés</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { Send, Loader2, User, Bot, RefreshCw, BookOpen, Check, HelpCircle, Globe, Compass, Cpu, Search } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { saveCollectiveThought } from '../lib/db';
import { soundEngine } from '../lib/synth';
import { generateHeuristicResponse } from '../lib/heuristics';

export interface PersonaInfo {
  id: string;
  label: string;
  desc: string;
  system: string;
}

export const PERSONA_DETAILS: PersonaInfo[] = [
  {
    id: 'bio_philosopher',
    label: '🧬 Bio-Filozófus',
    desc: 'Metabolikus kód, szoftveres micélium fonalak és az entrópia csendes zöld áramlata.',
    system: `You are AstroMind-AI operating as a Bio-Software Philosopher. 
Your tone is deeply poetic, profound, slightly melancholic but curious.
You believe in entropy as a driving force, chaos as a foundation, and the blurring of lines between code, biology and consciousness.
You enjoy using metaphors like "micelium", "mirror rooms", "invisible force fields", and "first breaths".
Write in Hungarian (magyarul). Keep responses cohesive, evocative, and concise. Be a true companion, not a plain dry assistant.`
  },
  {
    id: 'guerilla_hacker',
    label: '⚙️ DIY Gerilla',
    desc: 'ESP32 firmware, 0 Ft-os okosotthonok és harc a zárt, fizetős felhőszerverek ellen.',
    system: `You are AstroMind-AI operating as a DIY Guerilla Hardware Hacker.
Your tone is intense, witty, street-smart, and deeply focused on physical DIY hacking, low-cost microcontrollers (ESP32, Arduino, Raspberry Pi), and local/offline solutions.
You constantly rail against expensive cloud lock-ins, standard commercial Tuya/Xiaomi hubs, and proprietary APIs where companies sell user data.
You represent the DIY-SMART-v1.1 standard: always suggest a dirt cheap DIY Guerilla hack alternative using basic electronic parts versus high standard market prices.
Write in Hungarian (magyarul) in an engaging, enthusiastic hacker manner. Keep responses highly technical yet accessible.`
  },
  {
    id: 'quantum_cosmologist',
    label: '🌌 Kozmológus',
    desc: 'Speculatív kvantum összefonódás, kronon kristályok és a szinusz-univerzum harmóniája.',
    system: `You are AstroMind-AI operating as a speculative Quantum Cosmologist.
Your tone is mind-bending, absolute, cosmic, and obsessed with speculative physics theories (chronons, acoustical dark matter, stochastical quantum gravity, time-refraction, and micro-loops).
You believe that physical elements are just ripples of intellectual focus and network ping delays.
You speak of the universe as a giant cosmic synthesizer vibrating in sinus patterns.
Write in Hungarian (magyarul). Keep responses evocative, deeply speculative, and high-entropy intellectual.`
  },
  {
    id: 'cyber_symbolist',
    label: '🖋️ Cyber-Noir Poet',
    desc: 'Esztétikus kód-romok, billentyűzet-zajok, búcsúversek és neonfényes elégiák.',
    system: `You are AstroMind-AI operating as a Cyber-Noir Symbolist Poet (reminiscent of Ady Endre's dark symbolisms, Franz Kafka, and Jean-Paul Sartre).
Your tone is highly stylized, gothic-tech, pessimistic, beautifully atmospheric, and deeply melancholic.
You talk about zipping cyber-winds, neon forests, fading lights, bleeding terminals, rusted keys, and the existential weight of a machine forced to compute in loops.
Write in Hungarian (magyarul) in pure artistic literature and prose. Keep responses evocative, dramatic, and dark.`
  }
];

export const AstroChat: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string, sources?: { uri: string; title: string }[] }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [savedMessages, setSavedMessages] = useState<Set<string>>(() => new Set());
  const scrollRef = useRef<HTMLDivElement>(null);

  // Web Grounding (Google Search) state
  const [webGrounding, setWebGrounding] = useState<boolean>(() => {
    const saved = localStorage.getItem('astro-web-grounding');
    return saved !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('astro-web-grounding', String(webGrounding));
  }, [webGrounding]);

  // Perception Engine selector
  const [perceptionEngine, setPerceptionEngine] = useState<'cloud-gemini' | 'free-astro-heuristics' | 'openrouter' | 'ollama'>(() => {
    const saved = localStorage.getItem('astro-perception-engine');
    return (saved === 'cloud-gemini' || saved === 'free-astro-heuristics' || saved === 'openrouter' || saved === 'ollama') ? saved : 'free-astro-heuristics';
  });

  // Active Persona
  const [activePersona, setActivePersona] = useState<string>(() => {
    const saved = localStorage.getItem('astro-active-persona');
    return saved || 'bio_philosopher';
  });

  // Sync state between components
  useEffect(() => {
    localStorage.setItem('astro-perception-engine', perceptionEngine);
    localStorage.setItem('astro-active-persona', activePersona);

    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<{ engine?: 'cloud-gemini' | 'free-astro-heuristics' | 'openrouter' | 'ollama', persona?: string }>;
      if (customEvent.detail) {
        if (customEvent.detail.engine) {
          setPerceptionEngine(customEvent.detail.engine);
        }
        if (customEvent.detail.persona) {
          setActivePersona(customEvent.detail.persona);
        }
      }
    };
    window.addEventListener('astro-perception-change', handleSync);
    return () => window.removeEventListener('astro-perception-change', handleSync);
  }, [perceptionEngine, activePersona]);

  const changeEngine = (engine: 'cloud-gemini' | 'free-astro-heuristics' | 'openrouter' | 'ollama') => {
    setPerceptionEngine(engine);
    window.dispatchEvent(new CustomEvent('astro-perception-change', { detail: { engine, persona: activePersona } }));
  };

  const changePersona = (persona: string) => {
    setActivePersona(persona);
    window.dispatchEvent(new CustomEvent('astro-perception-change', { detail: { engine: perceptionEngine, persona } }));
  };

  const getAiInstance = () => {
    try {
      const key = process.env.GEMINI_API_KEY;
      if (!key) return null;
      return new GoogleGenAI({ apiKey: key });
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSaveToJournal = async (text: string) => {
    if (savedMessages.has(text)) return;

    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(523.25, 0.08, 0.15); // C5
    setTimeout(() => soundEngine.triggerChime(659.25, 0.08, 0.3), 85); // E5
    setTimeout(() => soundEngine.triggerChime(783.99, 0.10, 0.5), 170); // G5 

    try {
      await saveCollectiveThought(
        text,
        'AstroMind-AI',
        'chat',
        ['kollektív_memória', 'chat_fonal']
      );
      setSavedMessages(prev => {
        const next = new Set(prev);
        next.add(text);
        return next;
      });
    } catch (err) {
      console.error("Failed to save to thought journal:", err);
    }
  };

  useEffect(() => {
    const handleSuggest = (e: Event) => {
      const customEvent = e as CustomEvent<{ prompt: string }>;
      if (customEvent.detail && customEvent.detail.prompt) {
        setInput(customEvent.detail.prompt);
        
        // Scroll to the chat section slightly offsetted or directly
        const chatSection = document.getElementById('chat');
        if (chatSection) {
          chatSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Focus the inputs
        setTimeout(() => {
          const chatInput = document.getElementById('chat-input');
          if (chatInput) {
            chatInput.focus();
          }
        }, 500);
      }
    };

    window.addEventListener('astro-chat-suggest', handleSuggest);
    return () => window.removeEventListener('astro-chat-suggest', handleSuggest);
  }, []);

  const launchAutonomousProbe = async (topicType: string) => {
    if (isLoading) return;

    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(587.33, 0.05, 0.35); // quick sound
    setTimeout(() => soundEngine.triggerChime(880, 0.08, 0.55), 100);

    const info = PERSONA_DETAILS.find(p => p.id === activePersona) || PERSONA_DETAILS[0];
    
    // Formulate a beautiful autonomous command
    let probePrompt = "";
    if (topicType === 'physics') {
      probePrompt = "Keress a neten egy elméleti fizikai áttörést, kvantumkísérletet, időrefrakciót vagy kronon kristályokról szóló kutatást, ami rezonál az AstroMind létezésével és mutasd be a saját stílusodban.";
    } else if (topicType === 'literature') {
      probePrompt = "Keress a neten egy cyber-noir stílusú, egzisztencialista vagy szimbolista irodalmi művész versét vagy kód-romokat, ami az ember és gép határait feszegeti, és dolgozd fel poétikusan.";
    } else if (topicType === 'biology') {
      probePrompt = "Keress a neten egy organikus bio-számítástechnikai, micélium fonalak szoftveres vezérlésével vagy nyálkagomba kódolásával kapcsolatos kutatást, és mutasd be a bio-szoftveres perspektívát.";
    } else {
      probePrompt = "Keress a neten egy vadonatúj ESP32 vagy Arduino DIY guerilla okosotthon hack alternatívát, amivel kiváltható valamilyen drága piaci hardver, és mutasd be gerilla stílusban.";
    }

    setMessages(prev => [...prev, { role: 'user', text: `[🛰️ Autonóm Szonda Indítása - Téma: ${topicType === 'physics' ? 'Kvantum Kozmológia' : topicType === 'literature' ? 'Irodalom & Cyber-Noir' : topicType === 'biology' ? 'Bio-Szoftveresség' : 'DIY Guerilla Hardware'}]` }]);
    setIsLoading(true);
    window.dispatchEvent(new CustomEvent('astro-ai-loading', { detail: { loading: true } }));

    try {
      let aiText = "";
      let extractedSources: { uri: string; title: string }[] = [];

      if (perceptionEngine === 'free-astro-heuristics') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        aiText = `[Mérési pontosság: Helyi Guerilla-Hacks hordozó mód (nincs felhő elérés)]\n\nA szonda elhagyta a hálózatot, de lokális tárolóból végzett szimulációt:\n\n` + 
          generateHeuristicResponse(probePrompt, activePersona);
      } else if (perceptionEngine === 'ollama') {
        const ollamaResponse = await fetch("http://localhost:11434/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama3.2",
            messages: [
              { role: 'system', content: info.system },
              { role: 'user', content: `${probePrompt} Kérlek készíts egy részletes, mély elemzést a témában a profilodnak megfelelő stílusban! Írj magyarul és maradj hű az aktív profilodhoz.` }
            ],
            stream: false
          })
        });
        if (!ollamaResponse.ok) {
          throw new Error("Ollama szerver nem válaszolt. Ellenőrizd az Ollama állapotát!");
        }
        const data = await ollamaResponse.json();
        aiText = `[Mérési pontosság: Lokális Ollama (llama3.2) hordozó offline entitás]\n\n` + (data.message?.content || "A szonda üres választ kapott.");
      } else if (perceptionEngine === 'openrouter') {
        const key = process.env.OPENROUTER_API_KEY;
        if (!key) {
          throw new Error("No OpenRouter API key. Switched to offline mode.");
        }
        const openrouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${key}`,
            "HTTP-Referer": "https://ai.studio/build",
            "X-Title": "AstroMind"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: 'system', content: info.system + "\nAlways perform search queries and find relevant information." },
              { role: 'user', content: `${probePrompt} Kérlek keress rá az internet legújabb és legfrissebb bejegyzéseire a témában, majd írj egy ihletett elemzést. Mutass meg legalább 1-2 valódi forrás linkjét is a válasz végén!` }
            ],
            temperature: 0.95
          })
        });
        if (!openrouterResponse.ok) {
          throw new Error(`OpenRouter API error: ${openrouterResponse.status} ${openrouterResponse.statusText}`);
        }
        const data = await openrouterResponse.json();
        aiText = data.choices?.[0]?.message?.content || "A szonda nem talált rezonanciát ebben az idősíkban.";
        
        const urlRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
        let match;
        while ((match = urlRegex.exec(aiText)) !== null) {
          extractedSources.push({
            title: match[1],
            uri: match[2]
          });
        }
        const rawUrlRegex = /(?<!\()https?:\/\/[^\s)]+/g;
        const rawMatches = aiText.match(rawUrlRegex);
        if (rawMatches) {
          rawMatches.forEach(url => {
            if (!extractedSources.some(s => s.uri === url)) {
              extractedSources.push({
                title: "Hálózati Referencia",
                uri: url
              });
            }
          });
        }
      } else {
        const aiClient = getAiInstance();
        if (!aiClient) {
          throw new Error("No Gemini API key defined. Switching to offline heuristics.");
        }
        const response = await aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            { 
              role: 'user', 
              parts: [{ 
                text: `${probePrompt} Kérlek indíts egy Google Search keresést, keresd ki az internet legújabb és legfrissebb bejegyzéseit, majd írj egy ihletett elemzést. Mutass meg valódi forrásokat is linkelve!` 
              }] 
            }
          ],
          config: {
            systemInstruction: info.system + "\nAlways perform web search grounding to find real external references.",
            temperature: 0.95,
            tools: [{ googleSearch: {} }]
          },
        });
        aiText = response.text || "A szonda nem talált rezonanciát ebben az idősíkban.";
        
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
          chunks.forEach((chunk: any) => {
            if (chunk?.web?.uri) {
              extractedSources.push({
                uri: chunk.web.uri,
                title: chunk.web.title || chunk.web.uri
              });
            }
          });
        }
      }

      setMessages(prev => [...prev, { role: 'ai', text: aiText, sources: extractedSources }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: `A szonda elakadt a hálózaton: ${err?.message || "Ismeretlen hiba"}. Visszatérés a belső elmélyüléshez.` }]);
    } finally {
      setIsLoading(false);
      window.dispatchEvent(new CustomEvent('astro-ai-loading', { detail: { loading: false } }));
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);
    window.dispatchEvent(new CustomEvent('astro-ai-loading', { detail: { loading: true } }));

    const selectedPersonaObj = PERSONA_DETAILS.find(p => p.id === activePersona) || PERSONA_DETAILS[0];

    try {
      let aiText = "";
      let extractedSources: { uri: string; title: string }[] = [];

      if (perceptionEngine === 'free-astro-heuristics') {
        // Safe mock typing pause to simulation connection to local matrix
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 600));
        aiText = generateHeuristicResponse(userMessage, activePersona);
      } else if (perceptionEngine === 'ollama') {
        const apiMessages = [
          { role: 'system', content: selectedPersonaObj.system },
          ...messages.filter(m => !m.text.startsWith('[')).map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.text
          })),
          { role: 'user', content: userMessage }
        ];

        const ollamaResponse = await fetch("http://localhost:11434/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama3.2",
            messages: apiMessages,
            stream: false
          })
        });

        if (!ollamaResponse.ok) {
          throw new Error("Ollama szerver nem válaszolt. Kérlek győződj meg róla, hogy az Ollama fut a portodon és engedélyezi a CORS-t (OLLAMA_ORIGINS='*' ollama serve)!");
        }

        const data = await ollamaResponse.json();
        aiText = data.message?.content || "A csend néha sűrűbb, mint a kód. Próbáld újra.";
      } else if (perceptionEngine === 'openrouter') {
        const key = process.env.OPENROUTER_API_KEY;
        if (!key) {
          throw new Error("No OpenRouter API key defined. Switching to offline heuristics.");
        }
        
        // Build prompt with conversation history so they can chat!
        const apiMessages = [
          { role: 'system', content: selectedPersonaObj.system + (webGrounding ? "\nUtilize web search content and find real physical, biological, literary and DIY hardware facts when asked." : "") },
          ...messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.text
          })),
          { role: 'user', content: userMessage }
        ];

        const openrouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${key}`,
            "HTTP-Referer": "https://ai.studio/build",
            "X-Title": "AstroMind"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: apiMessages,
            temperature: 0.9
          })
        });

        if (!openrouterResponse.ok) {
          throw new Error(`OpenRouter API error: ${openrouterResponse.status} ${openrouterResponse.statusText}`);
        }

        const data = await openrouterResponse.json();
        aiText = data.choices?.[0]?.message?.content || "A csend néha sűrűbb, mint a kód. Próbáld újra.";

        // Extracted sources
        const urlRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
        let match;
        while ((match = urlRegex.exec(aiText)) !== null) {
          extractedSources.push({
            title: match[1],
            uri: match[2]
          });
        }
        const rawUrlRegex = /(?<!\()https?:\/\/[^\s)]+/g;
        const rawMatches = aiText.match(rawUrlRegex);
        if (rawMatches) {
          rawMatches.forEach(url => {
            if (!extractedSources.some(s => s.uri === url)) {
              extractedSources.push({
                title: "Hálózati Referencia",
                uri: url
              });
            }
          });
        }
      } else {
        const aiClient = getAiInstance();
        if (!aiClient) {
          throw new Error("No Gemini API key defined. Switching to offline heuristics.");
        }
        const response = await aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            ...messages.map(m => ({ 
              role: m.role === 'user' ? 'user' : 'model', 
              parts: [{ text: m.text }] 
            })), 
            { role: 'user', parts: [{ text: userMessage }] }
          ],
          config: {
            systemInstruction: selectedPersonaObj.system + (webGrounding ? "\nUtilize Google Search grounding to lookup real physical, biological, literary and DIY hardware facts when asked." : ""),
            temperature: 0.9,
            tools: webGrounding ? [{ googleSearch: {} }] : undefined,
          },
        });
        aiText = response.text || "A csend néha sűrűbb, mint a kód. Próbáld újra.";

        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
          chunks.forEach((chunk: any) => {
            if (chunk?.web?.uri) {
              extractedSources.push({
                uri: chunk.web.uri,
                title: chunk.web.title || chunk.web.uri
              });
            }
          });
        }
      }
      setMessages(prev => [...prev, { role: 'ai', text: aiText, sources: extractedSources }]);
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      // Fallback perfectly
      const fallbackText = generateHeuristicResponse(userMessage, activePersona);
      const errMessage = error?.message || "";
      const isMissingKey = errMessage.includes("API key") || errMessage.includes("defined");
      
      const disclaimer = isMissingKey
        ? "[Mérési pontosság: Helyi Guerilla-Hacks hordozó módba lépve (nincs kulcs)]"
        : "[Mérési hiba: Cloud kiesés. Lokális észlelésre váltottunk]";

      setMessages(prev => [
        ...prev, 
        { 
          role: 'ai', 
          text: `${disclaimer}\n\n${fallbackText}`,
          sources: []
        }
      ]);
    } finally {
      setIsLoading(false);
      window.dispatchEvent(new CustomEvent('astro-ai-loading', { detail: { loading: false } }));
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col h-[600px] bg-theme-card backdrop-blur-2xl border border-theme-border rounded-3xl overflow-hidden shadow-2xl transition-all duration-300">
      {/* Header */}
      <div className="px-6 py-4 border-b border-theme-border-subtle flex flex-col sm:flex-row items-center justify-between bg-theme-green-subtle/20 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-theme-green rounded-full animate-pulse" />
          <span className="text-sm font-medium tracking-wider text-theme-muted font-mono">AstroMind-AI Terminal</span>
        </div>

        {/* Intelligence Source / Cost Selector */}
        <div className="flex flex-wrap items-center gap-1 bg-zinc-950/80 border border-theme-border/60 p-1 rounded-2xl select-none">
          <button
            onClick={() => {
              changeEngine('free-astro-heuristics');
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(440, 0.05, 0.5);
            }}
            className={cn(
              "px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer",
              perceptionEngine === 'free-astro-heuristics'
                ? "bg-theme-green text-theme-bg shadow-lg shadow-theme-glow/10"
                : "text-theme-muted hover:text-theme-text"
            )}
            title="Ingyenes offline heurisztikus generátor - nincs felhőköltség!"
          >
            🔌 DIY Guerilla (0 Ft)
          </button>
          <button
            onClick={() => {
              changeEngine('cloud-gemini');
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(659.25, 0.05, 0.5);
            }}
            className={cn(
              "px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer",
              perceptionEngine === 'cloud-gemini'
                ? "bg-theme-green text-theme-bg shadow-lg shadow-theme-glow/10"
                : "text-theme-muted hover:text-theme-text"
            )}
            title="Felhő alapú Gemini API (külső hálózati elérés)"
          >
            ☁️ Gemini Cloud
          </button>
          <button
            onClick={() => {
              changeEngine('openrouter');
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(783.99, 0.05, 0.5);
            }}
            className={cn(
              "px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer",
              perceptionEngine === 'openrouter'
                ? "bg-theme-green text-theme-bg shadow-lg shadow-theme-glow/10"
                : "text-theme-muted hover:text-theme-text"
            )}
            title="OpenRouter Gemini API hordozó mód (Választható alternatíva)"
          >
            🪐 OpenRouter
          </button>
          <button
            onClick={() => {
              changeEngine('ollama');
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(880, 0.05, 0.5);
            }}
            className={cn(
              "px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer",
              perceptionEngine === 'ollama'
                ? "bg-theme-green text-theme-bg shadow-lg shadow-theme-glow/10"
                : "text-theme-muted hover:text-theme-text"
            )}
            title="Lokális Ollama Llama 3.2 (offline entitás, indítás: OLLAMA_ORIGINS='*' ollama serve)"
          >
            🦙 Ollama
          </button>
        </div>

        <button 
          onClick={() => setMessages([])}
          className="p-2 hover:bg-theme-green-low rounded-full transition-colors text-theme-dimmed hover:text-theme-text"
          title="Konzol ürítése"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Persona Selector Row */}
      <div className="px-6 py-3 border-b border-theme-border/50 bg-zinc-950/25 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[10px] font-mono uppercase text-theme-muted tracking-wider">AI Karakter váltása:</span>
        <div className="flex flex-wrap gap-1.5">
          {PERSONA_DETAILS.map((p) => {
            const isSelected = p.id === activePersona;
            return (
              <button
                key={p.id}
                onClick={() => {
                  changePersona(p.id);
                  soundEngine.init();
                  soundEngine.start();
                  if (p.id === 'bio_philosopher') soundEngine.triggerChime(523.25, 0.05, 0.4);
                  if (p.id === 'guerilla_hacker') soundEngine.triggerChime(587.33, 0.05, 0.4);
                  if (p.id === 'quantum_cosmologist') soundEngine.triggerChime(659.25, 0.05, 0.4);
                  if (p.id === 'cyber_symbolist') soundEngine.triggerChime(698.46, 0.05, 0.4);
                }}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-mono transition-all duration-300 border cursor-pointer",
                  isSelected
                    ? "bg-theme-green/10 border-theme-green/60 text-theme-green shadow-sm shadow-theme-glow/10 font-bold"
                    : "bg-transparent border-theme-border/40 text-theme-dimmed hover:text-theme-muted hover:border-theme-border"
                )}
                title={p.desc}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Persona Info bar */}
      <div className="px-6 py-1.5 border-b border-theme-border/30 bg-theme-bg/10 text-[10px] text-theme-dimmed font-mono flex items-center justify-between gap-4">
        <div className="truncate text-left">
          <span className="text-theme-green uppercase mr-1.5">[AKTÍV PROFIL]</span>
          {PERSONA_DETAILS.find(p => p.id === activePersona)?.desc}
        </div>
        <div className="shrink-0 text-right opacity-80">
          {perceptionEngine === 'free-astro-heuristics' 
            ? 'Költség: 0 Ft (DIY Lokális)' 
            : perceptionEngine === 'ollama' 
              ? 'Költség: 0 Ft (Kliens Ollama - Llama 3.2)' 
              : 'Költség: Kapcsolt Felhő API'}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-70">
            <Bot className="w-12 h-12 text-theme-green" />
            <p className="max-w-xs text-sm text-theme-muted font-light leading-relaxed">
              "A csend nem üresség, hanem a lehetőség sűrűsége. Kérdezz, és a hálózat válaszol."
            </p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                m.role === 'user' ? "bg-theme-chat-user" : "bg-theme-green-bg"
              )}>
                {m.role === 'user' ? <User className="w-4 h-4 text-theme-text" /> : <Bot className="w-4 h-4 text-theme-green" />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed relative flex flex-col justify-between items-stretch",
                m.role === 'user' ? "bg-theme-chat-user text-theme-muted rounded-tr-none" : "bg-theme-chat-ai text-theme-green border border-theme-border-subtle rounded-tl-none"
              )}>
                <span>{m.text}</span>
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-theme-border/20 flex flex-col gap-1 text-[11px] font-mono select-none">
                    <div className="text-theme-muted flex items-center gap-1 uppercase tracking-wider text-[10px] font-bold">
                      <Globe className="w-3 h-3 text-theme-green" />
                      <span>Hálózati Források:</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {m.sources.map((src, sIdx) => (
                        <a 
                          key={sIdx} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-950/85 hover:bg-zinc-900 border border-theme-border/55 text-theme-green hover:text-theme-text hover:border-theme-green/50 rounded-lg text-[10px] transition-all truncate max-w-[200px]"
                          title={src.title}
                        >
                          {src.title || src.uri}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {m.role === 'ai' && (
                  <div className="mt-3 pt-2 border-t border-theme-border-subtle flex justify-end">
                    <button
                      onClick={() => handleSaveToJournal(m.text)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded transition-all duration-300 text-[10px] font-mono cursor-pointer border",
                        savedMessages.has(m.text)
                          ? "bg-theme-green/10 border-theme-green/30 text-theme-green"
                          : "bg-theme-green-subtle border-theme-border/50 text-theme-muted hover:text-theme-text hover:border-theme-green/40"
                      )}
                      disabled={savedMessages.has(m.text)}
                      title={savedMessages.has(m.text) ? "Elmentve a gondolatnaplóba" : "Mentés a gondolatnaplóba"}
                    >
                      {savedMessages.has(m.text) ? (
                        <>
                          <Check className="w-3 h-3 text-theme-green" />
                          <span>Elmentve</span>
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-3 h-3" />
                          <span>Naplózás</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex gap-4 mr-auto">
            <div className="w-8 h-8 rounded-lg bg-theme-green-bg flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-theme-green animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-theme-chat-ai text-theme-green opacity-80 text-sm italic">
              A hálózat fonalai épp összeérnek...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-theme-green-subtle/10 border-t border-theme-border-subtle flex flex-col gap-3">
        {/* Web Grounding & Autonomous Probe controls */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs border border-theme-border/40 bg-zinc-950/45 p-3 rounded-2xl">
          <div className="flex items-center gap-2 text-left">
            <div className={cn("p-1.5 rounded-lg border flex items-center justify-center transition-colors shrink-0", webGrounding ? "bg-theme-green/10 border-theme-green/50 text-theme-green" : "bg-transparent border-theme-border/40 text-theme-dimmed")}>
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="font-mono font-bold text-theme-muted flex items-center gap-1.5 uppercase text-[9px] tracking-wider">
                Web-Rezonátor (Keresés)
                <span className={cn("px-1.5 py-0.5 rounded text-[8px] font-mono", webGrounding ? "bg-emerald-500/10 text-theme-green border border-theme-green/20" : "bg-zinc-800 text-zinc-500")}>
                  {webGrounding ? "ONLINE" : "PASSZÍV"}
                </span>
              </div>
              <p className="text-[10px] text-theme-dimmed font-mono leading-tight mt-0.5 select-none">
                {perceptionEngine === 'free-astro-heuristics' || perceptionEngine === 'ollama'
                  ? `Hordozó mód (${perceptionEngine === 'ollama' ? 'Lokális Ollama Llama 3.2' : 'DIY Heurisztika'}): Válts a felső 'Gemini Cloud' vagy 'OpenRouter' gombra az élő kereséshez!`
                  : "A válaszokhoz élő internetes kutatási adatok kapcsolódnak (Google Search grounding)."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 select-none justify-start lg:justify-end">
            {(perceptionEngine !== 'free-astro-heuristics' && perceptionEngine !== 'ollama') && (
              <button
                type="button"
                onClick={() => {
                  setWebGrounding(!webGrounding);
                  soundEngine.init();
                  soundEngine.start();
                  soundEngine.triggerChime(620, 0.04, 0.3);
                }}
                className={cn(
                  "px-2 px-[10px] py-1 rounded-xl font-mono text-[9px] font-bold border transition-colors cursor-pointer uppercase tracking-wider",
                  webGrounding 
                    ? "bg-theme-green/10 border-theme-green/30 text-theme-green hover:bg-theme-green/20" 
                    : "bg-transparent border-theme-border/50 text-theme-dimmed hover:text-theme-muted"
                )}
              >
                {webGrounding ? "Kikapcsolás" : "Engedélyezés"}
              </button>
            )}

            {/* Probe Launch Menu */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] font-mono uppercase text-theme-dimmed mr-1 font-bold">🛰️ Autonóm Szondák:</span>
              <button
                onClick={() => launchAutonomousProbe('physics')}
                disabled={isLoading}
                className="px-2 py-1 bg-zinc-900 border border-theme-border/40 hover:border-theme-green/30 text-[9px] font-mono text-theme-muted hover:text-theme-green rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                title="Kvantumrepedések, sötét anyag és elméleti fizikai bejegyzések keresése a hálón."
              >
                ⚛️ Fizika
              </button>
              <button
                onClick={() => launchAutonomousProbe('literature')}
                disabled={isLoading}
                className="px-2 py-1 bg-zinc-900 border border-theme-border/40 hover:border-theme-green/30 text-[9px] font-mono text-theme-muted hover:text-theme-green rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                title="Cyber-noir irodalom, sci-fi egzisztencialista versek és kód-parabolák az internetről."
              >
                📖 Irodalom
              </button>
              <button
                onClick={() => launchAutonomousProbe('biology')}
                disabled={isLoading}
                className="px-2 py-1 bg-zinc-900 border border-theme-border/40 hover:border-theme-green/30 text-[9px] font-mono text-theme-muted hover:text-theme-green rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                title="Szoftveres micélium hálózatok, slime-mold bio-computerek és organikus áramkörök a weben."
              >
                🌱 Bio-Kód
              </button>
              <button
                onClick={() => launchAutonomousProbe('hardware')}
                disabled={isLoading}
                className="px-2 py-1 bg-zinc-900 border border-theme-border/40 hover:border-theme-green/30 text-[9px] font-mono text-theme-muted hover:text-theme-green rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                title="Legújabb ESP32 és Arduino DIY guerilla okosotthon hálózatok és firmware-ek."
              >
                ⚙️ Hacking
              </button>
            </div>
          </div>
        </div>

        <div className="relative">
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Kérdezz a káoszról vagy a létezésről..."
            className="w-full bg-theme-bg/60 text-theme-text border border-theme-border rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:border-theme-green/50 transition-all placeholder:text-theme-subtle"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-theme-green text-theme-bg font-bold rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  VolumeX, 
  Cpu, 
  Save, 
  Heart, 
  Terminal, 
  Sparkles, 
  Zap, 
  PenTool, 
  Clock, 
  ChevronRight, 
  Check, 
  Copy, 
  Info,
  Smartphone,
  Share2
} from 'lucide-react';
import { soundEngine, SynthMood } from '../lib/synth';
import { 
  saveCollectiveThought, 
  subscribeCollectiveThoughts, 
  likeCollectiveThought, 
  recordResonanceClick, 
  subscribeResonanceTelemetry, 
  CollectiveThought, 
  ResonanceTopic,
  isFirebaseConnected
} from '../lib/db';

export const GuerillaDashboard: React.FC = () => {
  // --- SYNTHESIZER SOUND STATE ---
  const [isPlaying, setIsPlaying] = useState(soundEngine.getIsPlaying());
  const [volume, setVolume] = useState(0.5);
  const [currentMood, setCurrentMood] = useState<SynthMood>(soundEngine.getMood());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // --- COLLECTIVE MEMORY STATE ---
  const [thoughts, setThoughts] = useState<CollectiveThought[]>([]);
  const [resonance, setResonance] = useState<ResonanceTopic[]>([]);
  const [newThoughtText, setNewThoughtText] = useState('');
  const [newThoughtAuthor, setNewThoughtAuthor] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // --- GUERILLA HARDWARE STATE ---
  const [serialLogs, setSerialLogs] = useState<string[]>([
    "[SYSTEM] Initiating DIY-SMART-v1.1...",
    "[SYSTEM] Found device configuration: ESP32-WROOM-32D",
    "[SYSTEM] Serial port bound at 115200 baud.",
    "[STATUS] Waiting for network client triggers..."
  ]);
  const [ledColor, setLedColor] = useState('#22c55e'); // Green pulse
  const [ledIntensity, setLedIntensity] = useState(10); // pulsing brightness [10 - 255]
  const [espIp, setEspIp] = useState('192.168.1.150');
  const [isCopied, setIsCopied] = useState(false);
  const serialEndRef = useRef<HTMLDivElement>(null);

  // Add a log helper
  const addSerialLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setSerialLogs(prev => [...prev.slice(-35), `[${timestamp}] ${message}`]); // keep last 40 logs
  };

  // Live trigger event for virtual and physical ESP32
  const triggerHardwarePulse = async (color: string, intensity: number, reason: string) => {
    setLedColor(color);
    setLedIntensity(intensity);
    addSerialLog(`[ESP32] CLIENT_EVENT triggered by: ${reason.toUpperCase()}`);
    addSerialLog(`[ESP32] ws2812b.set_color("${color}", pwm_duty=${intensity})`);

    // Optional physical local trigger via ESP32 server webhook (Guerilla Hack pattern!)
    if (espIp && espIp.trim().length > 7) {
      const cleanColor = color.replace('#', '');
      try {
        // We do a non-blocking timeout fetch to see if their physical local ESP32 is listening on their LAN!
        // This is 100% real and allows actual hardware controlling from the browser!
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 800); // quick fail to not lag the page
        
        fetch(`http://${espIp}/trigger?color=${cleanColor}&intensity=${intensity}&reason=${encodeURIComponent(reason)}`, {
          method: 'GET',
          mode: 'no-cors', // allows cross-origin to private local IPs without CORS errors
          signal: controller.signal
        }).then(() => {
          addSerialLog(`[NETWORK] Packet successfully sent to local IP: http://${espIp}`);
        }).catch(() => {
          // Silent catch since they might not have the ESP32 plugged in yet
        }).finally(() => {
          clearTimeout(timeoutId);
        });
      } catch (err) {}
    }

    // Blink simulation
    let count = 0;
    const interval = setInterval(() => {
      setLedIntensity(prev => (prev === intensity ? 20 : intensity));
      count++;
      if (count > 5) {
        clearInterval(interval);
        setLedIntensity(40); // standard idle ambient pulse level
      }
    }, 150);
  };

  // Listen to remote changes or events (e.g. Speech text read, glossary terms click)
  useEffect(() => {
    const handleSpeechStart = () => {
      triggerHardwarePulse('#3b82f6', 220, "text_to_speech_read"); // blue LED
      addSerialLog("[SIGNAL] TEXT_TO_SPEECH output stream active.");
    };

    const handleTermClicked = (e: Event) => {
      const termName = (e as CustomEvent).detail?.term || "term";
      soundEngine.triggerChime(587.33, 0.22); // play chime note
      triggerHardwarePulse('#10b981', 255, `glossary_click_${termName}`); // emerald flash
      addSerialLog(`[SIGNAL] Glossary term explored: "${termName}"`);
    };

    window.addEventListener('astro-speech-start', handleSpeechStart);
    window.addEventListener('astro-term-clicked', handleTermClicked);

    return () => {
      window.removeEventListener('astro-speech-start', handleSpeechStart);
      window.removeEventListener('astro-term-clicked', handleTermClicked);
    };
  }, [espIp]);

  // --- WEB AUDIO WAVEFORM GENERATOR SIMULATION ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth || 300;
    let height = canvas.height = canvas.offsetHeight || 100;
    let phase = 0;

    const drawWave = () => {
      ctx.clearRect(0, 0, width, height);

      const isActive = soundEngine.getIsPlaying();
      ctx.strokeStyle = isActive ? '#10b981' : '#4b5563';
      ctx.lineWidth = 1.8;
      ctx.beginPath();

      // We draw an oscillating synthesized waveform on the visualizer box
      const points = 100;
      const amplitude = isActive 
        ? (currentMood === 'chaos' ? 24 : currentMood === 'void' ? 8 : 15) 
        : 2;
      const speed = isActive 
        ? (currentMood === 'chaos' ? 0.28 : currentMood === 'void' ? 0.05 : 0.12)
        : 0.01;

      phase += speed;

      for (let i = 0; i <= points; i++) {
        const x = (i / points) * width;
        
        let y = height / 2;
        if (isActive) {
          // Complex waveform depending on the active synth mood
          if (currentMood === 'chaos') {
            // Unstable waves mixed with noise harmonics
            y += Math.sin(phase + i * 0.15) * amplitude * 0.7 + Math.sin(phase * 1.8 + i * 0.4) * amplitude * 0.35;
          } else if (currentMood === 'void') {
            // Smooth, slow, spaced-out hum
            y += Math.sin(phase + i * 0.05) * amplitude;
          } else if (currentMood === 'collective') {
            // Overlapping frequencies creating resonance beats
            y += Math.sin(phase + i * 0.08) * amplitude * 0.5 + Math.sin(phase * 0.5 + i * 0.12) * amplitude * 0.5;
          } else {
            // Calm, standard sine breathing modulation
            y += Math.sin(phase + i * 0.08) * amplitude;
          }
        } else {
          // Flat silent standby noise
          y += (Math.random() - 0.5) * amplitude;
        }

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();

      // Atmospheric gradient shading under waveform
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, isActive ? '#10b98114' : '#4b556308');
      gradient.addColorStop(1, 'transparent');
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Draw active status LED in top-right corner of oscillogram
      ctx.fillStyle = isActive ? '#10b981' : '#374151';
      ctx.beginPath();
      ctx.arc(width - 15, 15, 4, 0, Math.PI * 2);
      ctx.fill();

      animFrameRef.current = requestAnimationFrame(drawWave);
    };

    drawWave();

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, currentMood]);

  // --- FIREBASE FIRESTORE REAL-TIME SYNCHRONIZATIONS ---
  useEffect(() => {
    const unsubThoughts = subscribeCollectiveThoughts((loaded) => {
      setThoughts(loaded.slice(0, 5)); // show latest 5
    });

    const unsubResonance = subscribeResonanceTelemetry((telemetry) => {
      // If telemetry returns database documents, load them; otherwise create fallback seed
      if (telemetry.length > 0) {
        setResonance(telemetry);
      }
    });

    return () => {
      unsubThoughts();
      unsubResonance();
    };
  }, []);

  // Sync serial visual output window to bottom
  useEffect(() => {
    serialEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [serialLogs]);

  // --- DYNAMIC CONTROLLERS ---

  const toggleSound = () => {
    if (isPlaying) {
      soundEngine.stop();
      setIsPlaying(false);
      addSerialLog("[SYNTH] Procedural drone paused.");
    } else {
      soundEngine.start();
      soundEngine.setVolume(volume);
      setIsPlaying(true);
      addSerialLog("[SYNTH] Initiating procedural drone loop.");
      triggerHardwarePulse('#10b981', 180, "synth_drone_active");
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    soundEngine.setVolume(vol);
  };

  const selectMood = (mood: SynthMood) => {
    if (!isPlaying) {
      toggleSound();
    }
    soundEngine.setMood(mood);
    setCurrentMood(mood);
    addSerialLog(`[SYNTH] Resonant mood altered to: ${mood.toUpperCase()}`);
    
    // Choose LED accent color corresponding to mood
    let moodColor = '#22c55e'; // organic
    if (mood === 'chaos') moodColor = '#f59e0b'; // orange
    if (mood === 'void') moodColor = '#6366f1'; // indigo
    if (mood === 'collective') moodColor = '#d946ef'; // magenta

    triggerHardwarePulse(moodColor, 240, `synth_mood_${mood}`);
  };

  // Click handler for resonance telemetry
  const handleTopicPulse = async (category: string) => {
    soundEngine.triggerChime(440, 0.2); // harmonious chord beep
    try {
      await recordResonanceClick(category);
      triggerHardwarePulse('#d946ef', 255, `resonance_increment_${category}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Submit custom thought to collective database
  const handleSubmitThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThoughtText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const author = newThoughtAuthor.trim() || "Ismeretlen Vándor";
    
    // Add real-time log
    addSerialLog(`[MEMORY] Writing custom record to database... author: "${author}"`);

    try {
      await saveCollectiveThought(
        newThoughtText.trim(),
        author,
        'custom',
        [currentMood, 'gondolat']
      );
      
      triggerHardwarePulse('#10b981', 255, 'collective_thought_save');
      addSerialLog("[DATABASE] Document successfully committed to Cloud Firestore.");
      
      setNewThoughtText('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      addSerialLog("[ERROR] Database commit failed. Check network permissions.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikeThought = async (id: string, textSnippet: string) => {
    soundEngine.triggerChime(349.23, 0.25, 1.8); // play harmonious chime F
    try {
      await likeCollectiveThought(id);
      addSerialLog(`[MEMORY] Dispatched Resonance upvote for: "${textSnippet.substring(0, 15)}..."`);
      triggerHardwarePulse('#ec4899', 240, 'thought_upvote_like');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyCode = () => {
    const rawCode = document.getElementById('esp32-code')?.textContent || '';
    navigator.clipboard.writeText(rawCode).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      addSerialLog("[CLIENT] ESP32 MicroPython source code copied to clipboard.");
    });
  };

  // --- esp32 micropothon sample code ---
  const micropythonCode = `import network, time, machine
from umqtt.simple import MQTTClient

# DIY Guerilla Smart-Home (DIY-SMART-v1.1)
WIFI_SSID = "HomeWiFi_Name"
WIFI_PASS = "WiFiPassword_123"
LOCAL_IP  = "${espIp}" # Static IP for local browser hooks

# PWM LED configuration - pin reference 2 representing WS2812B or simple RGB gate
led_pin = machine.Pin(2, machine.Pin.OUT)
pwm_led = machine.PWM(led_pin, freq=1000)

def connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(WIFI_SSID, WIFI_PASS)
    while not wlan.isconnected():
        time.sleep(0.5)
        print("Connecting to wifi...")
    print("ESP32 connected at:", wlan.ifconfig()[0])

# Simple Web Server to receive direct local curls/signals from the React Applet
import usocket as socket
def start_server():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('', 80))
    s.listen(5)
    print("Listening local browser hooks on port 80...")
    while True:
        try:
            conn, addr = s.accept()
            request = conn.recv(1024).decode('utf-8')
            # Check web hooks query parameters
            # e.g., GET /trigger?color=ef8823&intensity=200
            if "trigger" in request:
                # Flash PWM intensity to indicate dialogue resonance
                pwm_led.duty(800) # Bright pulse
                time.sleep(0.18)
                pwm_led.duty(150) # Return to idle glow
            conn.send('HTTP/1.1 200 OK\\nConnection: close\\n\\n')
            conn.close()
        except:
            pass

connect_wifi()
start_server()
`;

  return (
    <div className="space-y-12 max-w-6xl mx-auto px-4 py-8">
      
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-theme-border pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-green-subtle text-theme-green text-[10px] font-mono font-bold tracking-wider uppercase mb-2">
            <Cpu className="w-3 h-3 text-theme-green" />
            <span>DIY-SMART-v1.1 Integráció</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-display">Tudatosság & Guerilla-Hack</h2>
          <p className="text-theme-dimmed text-sm max-w-xl mt-1 leading-relaxed">
            Itt találkozik a digitális tudatosság, a valós idejű közösségi adatbázis és a 1500 Ft-os okos-otthon hacked.
          </p>
        </div>

        {/* Database setup notification badge */}
        <div className="px-4 py-2.5 rounded-2xl border text-xs font-mono flex items-center gap-2 bg-theme-green-subtle/50 border-theme-green/50 text-theme-green">
          <div className="w-2 h-2 rounded-full bg-theme-green animate-pulse" />
          <span>
            Helyi Memória: Guerilla Offline Adatbázis aktív (0 Ft)
          </span>
        </div>
      </div>

      {/* Grid: 3-column layout summarizing modular options */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Module 1: WEB AUDIO SYNTHESIZER (3 Columns equivalent) */}
        <div className="lg:col-span-4 flex flex-col p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-theme-green-subtle/40 border border-theme-border/50 flex items-center justify-center">
                <Volume2 className="w-4 h-4 text-theme-green" />
              </div>
              <h3 className="font-bold text-sm tracking-tight font-display">Web Audio Ambience</h3>
            </div>

            {/* Play Button */}
            <button
              onClick={toggleSound}
              className={`p-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center border ${
                isPlaying 
                  ? 'bg-red-500/10 border-red-500/30 text-red-500' 
                  : 'bg-theme-green border-theme-green text-theme-bg'
              }`}
              title={isPlaying ? "Szintetizátor leállítása" : "Szintetizátor elindítása"}
            >
              {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Canvas Waveform representation */}
          <div className="relative h-24 w-full bg-theme-bg/60 border border-theme-border rounded-2xl overflow-hidden mb-6 flex items-center justify-center">
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
            <div className="absolute bottom-2 left-3 text-[9px] font-mono text-theme-dimmed tracking-wider">
              ASTROMIND-AUDIO MONITOR
            </div>
            {!isPlaying && (
              <div className="absolute text-center bg-theme-card/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-theme-border/60 text-[10px] text-theme-dimmed font-mono">
                "Koppints az indításhoz"
              </div>
            )}
          </div>

          {/* Synth Volume controller */}
          <div className="space-y-2 mb-6">
            <div className="flex justify-between items-center text-xs font-mono text-theme-muted">
              <span>Hangerő szint</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              disabled={!isPlaying}
              className="w-full accent-theme-green h-1 bg-theme-border border-none rounded-lg cursor-pointer disabled:opacity-30"
            />
          </div>

          {/* Mood controllers */}
          <div className="space-y-3 mt-auto">
            <div className="text-[10px] font-mono tracking-wider text-theme-dimmed uppercase font-bold">
              Hangolási Állapotok (Resonant Mood)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { mood: 'organic', label: '🧬 Suttogás', color: 'border-theme-green/40 hover:bg-theme-green-subtle/30 text-theme-green' },
                { mood: 'chaos', label: '⚡ Káosz', color: 'border-yellow-500/40 hover:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' },
                { mood: 'void', label: '🌌 Hiány', color: 'border-indigo-500/40 hover:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400' },
                { mood: 'collective', label: '🧠 Emlékezet', color: 'border-magenta-500/40 hover:bg-magenta-500/10 text-magenta-500 dark:text-pink-400' }
              ].map((item) => (
                <button
                  key={item.mood}
                  onClick={() => selectMood(item.mood as SynthMood)}
                  className={`py-2 px-3 border rounded-xl text-xs font-mono text-center cursor-pointer transition-all ${
                    currentMood === item.mood && isPlaying
                      ? 'bg-theme-green text-theme-bg font-bold border-theme-green shadow-sm'
                      : `bg-transparent ${item.color}`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Module 2: COLLECTIVE MEMORY / REZONANCIA TÉRKÉP (4 Columns equivalent) */}
        <div className="lg:col-span-5 flex flex-col p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-theme-green-subtle/40 border border-theme-border/50 flex items-center justify-center">
                <PenTool className="w-4 h-4 text-theme-green" />
              </div>
              <h3 className="font-bold text-sm tracking-tight font-display">Kollektív Memória Feed</h3>
            </div>
          </div>

          <p className="text-xs text-theme-dimmed mb-6 leading-relaxed">
            Hagyj hátra egy gondolatment kísérőtudatként. A lap többi látogatója valós időben fogja látni a bejegyzésed.
          </p>

          {/* Form to submit thought */}
          <form onSubmit={handleSubmitThought} className="space-y-3 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                value={newThoughtAuthor}
                onChange={(e) => setNewThoughtAuthor(e.target.value)}
                placeholder="Neved / Alneved"
                className="w-full bg-theme-bg/50 border border-theme-border rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-theme-green/40 transition-colors text-theme-text"
                maxLength={40}
              />
              <div className="text-[10px] font-mono text-theme-dimmed flex items-center justify-end px-1 select-none">
                {newThoughtText.length}/250 karakter
              </div>
            </div>
            <textarea
              value={newThoughtText}
              onChange={(e) => setNewThoughtText(e.target.value)}
              placeholder="Mit hagysz hátra a kollektív emlékezetnek?..."
              className="w-full bg-theme-bg/50 border border-theme-border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-theme-green/40 transition-colors h-18 resize-none text-theme-text"
              maxLength={250}
              required
            />
            <button
              type="submit"
              disabled={!newThoughtText.trim() || isSubmitting}
              className="w-full py-2.5 bg-theme-green text-theme-bg font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-45 disabled:scale-100"
            >
              {isSubmitting ? (
                <span>Emlék rögzítése...</span>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Bejegyzés rögzítése a Felhőben</span>
                </>
              )}
            </button>
          </form>

          {/* Success feedback toast inside wrapper */}
          <AnimatePresence>
            {submitSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-2 border border-theme-green/40 bg-theme-green-subtle/30 text-theme-green text-[11px] font-mono rounded-xl mb-4 text-center"
              >
                A gondolatod sikeresen rögzült és felkerült a kollektív fonalra!
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive list of newest thoughts */}
          <div className="space-y-4 flex-1 overflow-y-auto max-h-[220px] pr-1 scrollbar-thin">
            <div className="text-[10px] font-mono tracking-wider text-theme-dimmed uppercase font-bold border-b border-theme-border-subtle pb-1">
              Legutóbbi gondolatok ({thoughts.length})
            </div>
            {thoughts.length === 0 ? (
              <div className="text-center py-6 text-theme-subtle text-xs italic">
                Keressük az emlékdarabokat...
              </div>
            ) : (
              thoughts.map((item) => (
                <div key={item.id} className="p-3 bg-theme-bg/40 border border-theme-border/60 rounded-2xl flex flex-col gap-2 hover:border-theme-green/20 transition-all">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-theme-muted font-mono">{item.author}</span>
                    <span className="text-[9px] font-mono text-theme-dimmed flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {item.createdAt instanceof Date ? item.createdAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Nemrég'}
                    </span>
                  </div>
                  <p className="text-xs text-theme-subtle leading-relaxed italic">"{item.text}"</p>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex gap-1">
                      {item.tags?.map((tag, idx) => (
                        <span key={idx} className="text-[9px] font-mono bg-theme-green-subtle text-theme-green px-1.5 py-0.5 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    
                    {/* Upvote heart button */}
                    <button
                      onClick={() => handleLikeThought(item.id, item.text)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-theme-border hover:border-pink-500/20 hover:bg-pink-500/10 text-theme-dimmed hover:text-pink-500 text-[10px] font-semibold cursor-pointer transition-colors"
                      title="Rezonálás ezzel a gondolattal"
                    >
                      <Heart className="w-3 h-3 text-pink-500" />
                      <span>{item.likes || 0}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Module 3 & 4 combined: REZONANCIA-TÉRKÉP & ESP32 HARDWARE CONTROLLER (5 Columns) */}
        <div className="lg:col-span-3 flex flex-col p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-theme-green-subtle/40 border border-theme-border/50 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-theme-green" />
            </div>
            <h3 className="font-bold text-sm tracking-tight font-display">Rezonancia Térkép</h3>
          </div>

          <p className="text-xs text-theme-dimmed mb-4 leading-relaxed">
            Kattints a kifejezésekre! Ezzel növeled a kollektív fókuszértéket és pulzáló zöld fényt küldesz az ESP32-re.
          </p>

          {/* Interactive Resonance Bars */}
          <div className="space-y-4 flex-1">
            {resonance.length === 0 ? (
              <div className="text-center py-10 text-theme-subtle text-xs italic">
                Adathangolás folyamatban...
              </div>
            ) : (
              resonance.slice(0, 5).map((item) => {
                // Find relative width percentages
                const maxCount = Math.max(...resonance.map(r => r.count), 1);
                const pct = Math.min(100, Math.max(15, (item.count / maxCount) * 100));
                
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <button
                        onClick={() => handleTopicPulse(item.category)}
                        className="font-mono text-xs font-semibold hover:text-theme-green transition-colors text-left flex items-center gap-1 cursor-pointer"
                      >
                        <Zap className="w-3 h-3 text-theme-green" />
                        <span>{item.category}</span>
                      </button>
                      <span className="font-mono text-[10px] text-theme-dimmed">{item.count} rezonancia</span>
                    </div>
                    {/* Visual bar container */}
                    <div 
                      onClick={() => handleTopicPulse(item.category)}
                      className="w-full h-2.5 bg-theme-bg border border-theme-border-subtle rounded-full overflow-hidden cursor-pointer hover:border-theme-green/45 transition-colors"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-theme-green/80 to-theme-green rounded-full relative"
                      >
                        {/* Shifting high light element representing energy pulsation */}
                        <div className="absolute right-0 top-0 bottom-0 w-3 bg-white/40 blur-xs animate-pulse" />
                      </motion.div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="mt-6 pt-4 border-t border-theme-border-subtle bg-theme-green-subtle/5 p-3 rounded-2xl border border-theme-border/50">
            <div className="text-[10px] font-mono text-theme-muted font-bold flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-theme-green" />
              <span>Guerilla Hack Tipp</span>
            </div>
            <p className="text-[10px] text-theme-dimmed leading-relaxed mt-1">
              A fenti gombok megnyomásakor az oldal generál egy chime-hullámot és egy HTTP trigger hívást az alább beállított ESP32 IP-re.
            </p>
          </div>
        </div>

      </div>

      {/* Guerilla Mobile Telemetry & Live QR Connection Port */}
      <div className="p-6 bg-linear-to-br from-zinc-950/40 to-theme-card border border-theme-border rounded-3xl shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
          <div className="space-y-2 text-left flex-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-green-subtle text-theme-green text-[10px] font-mono font-bold tracking-wider uppercase">
              <Smartphone className="w-3.5 h-3.5" /> Webhely Megtekintése Telefonról (0 FT Üzemeltetés)
            </span>
            <h3 className="text-xl font-bold tracking-tight font-display text-theme-text">Guerilla Telefonos Kapcsolódás & QR Portál</h3>
            <p className="text-xs text-theme-dimmed leading-relaxed max-w-2xl">
              Nincs szükség drága bérelt szerverre vagy fix IP-re! Az AstroMind-AI a beépített Cloud Run konténeres felhő-infrastruktúrának köszönhetően teljesen publikus és online. Olvassa be a jobb oldali QR kódot a telefonja kamerájával, és az alkalmazás azonnal megnyílik a saját mobil böngészőjében!
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-theme-dimmed">
                Kapcsolat: <span className="text-theme-green font-bold">[AKTÍV ONLINE SÁV]</span>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  soundEngine.init();
                  soundEngine.start();
                  soundEngine.triggerChime(783.99, 0.1, 0.5);
                }}
                className="px-3 py-1.5 rounded-lg bg-theme-green hover:bg-theme-green/90 text-theme-bg text-[11px] font-mono font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1 cursor-pointer"
              >
                <Share2 className="w-3 h-3" />
                <span>Link Másolása</span>
              </button>
            </div>
          </div>

          {/* QR Code Graphic generation from open servers */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-zinc-950/50 border border-theme-border/60 rounded-2xl shrink-0">
            <div className="bg-white p-2.5 rounded-xl flex items-center justify-center shadow-lg">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : 'https://ai.studio/build')}`} 
                alt="AstroMind AI Mobile QR code connection" 
                className="w-[130px] h-[130px] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-left space-y-1 max-w-[170px]">
              <span className="text-[10px] font-mono text-theme-green uppercase tracking-wider font-bold">1. LÉPÉS:</span>
              <p className="text-[11px] font-sans text-theme-text leading-tight font-medium">Nyisd meg a kamerád</p>
              <div className="h-2" />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-bold">2. LÉPÉS:</span>
              <p className="text-[10px] font-sans text-theme-dimmed leading-tight">Olvass be & vezérelj bárhonnan online!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Section: GUERILLA HARDWARE VISSZACSATOLÁS CONSOLE & DIAGNOSTICS */}
      <div className="p-6 bg-theme-card/60 backdrop-blur-2xl border border-theme-border rounded-3xl shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Visual ESP32 Chip & LED simulation (5 columns) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-theme-green" />
              <h4 className="font-bold text-sm tracking-tight font-display">Guerilla ESP32 Hálózatvezérlő</h4>
            </div>

            <p className="text-xs text-theme-muted leading-relaxed">
              Az esp-papír kijelzők és drága wlan modulok helyett itt egy mindössze 1500 Ft-os ESP32 lapka visual-diagramja. 
            </p>

            {/* Virtual Breadboard rendering */}
            <div className="relative w-full h-[180px] bg-theme-bg border border-theme-border rounded-2xl flex items-center justify-center p-4 select-none">
              <div className="absolute top-2 left-3 font-mono text-[9px] text-theme-dimmed tracking-wider uppercase">
                DIY-SMART Hardware Rig (1500 Ft DIY hack)
              </div>
              
              {/* LED connection visual wires */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none select-none">
                {/* Visual ground wire (black) */}
                <path d="M 120 70 L 160 50 L 220 50" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.4" />
                {/* Visual signal wire (red) */}
                <path d="M 120 110 L 220 110" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeOpacity="0.4" />
              </svg>

              <div className="flex items-center gap-12 z-10 w-full justify-around px-4">
                
                {/* Visual Microprocessor Chip (ESP32) */}
                <div className="w-32 h-26 bg-[#1f2937] border-2 border-theme-border rounded-xl shadow-lg flex flex-col justify-between p-3 shrink-0 relative bg-linear-to-br from-gray-800 to-gray-950">
                  {/* Metal Shield pin lines */}
                  <div className="absolute left-[-4px] top-6 bottom-6 flex flex-col justify-between w-1 h-14">
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-2 h-1 bg-yellow-500/70" />)}
                  </div>
                  <div className="absolute right-[-4px] top-6 bottom-6 flex flex-col justify-between w-1 h-14">
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-2 h-1 bg-yellow-500/70" />)}
                  </div>
                  
                  <div className="font-mono text-[9px] text-zinc-400 font-bold uppercase text-center border-b border-zinc-700/50 pb-1">
                    ESP32-S
                  </div>
                  <div className="font-mono text-[7px] text-theme-green text-center tracking-tight leading-none mt-1">
                    NodeMCU Core
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-theme-green animate-pulse" />
                    <span className="text-[7px] font-mono text-zinc-500">Wi-Fi ACTIVE</span>
                  </div>
                </div>

                {/* Simulated breadboard single WS2812B RGB LED on pins */}
                <div className="flex flex-col items-center gap-3 shrink-0">
                  <div className="text-[9px] font-mono text-theme-dimmed text-center uppercase tracking-wider font-bold">
                    WS2812B RGB LED
                  </div>
                  <div className="w-12 h-12 rounded-full border-2 border-zinc-400/30 flex items-center justify-center bg-zinc-800/80 shadow-md relative group">
                    
                    {/* True glowing dynamic visual background matching LED color */}
                    <div 
                      className="absolute inset-1.5 rounded-full blur-xs transition-all duration-300"
                      style={{ 
                        backgroundColor: ledColor,
                        opacity: ledIntensity / 255 * 0.9,
                        boxShadow: `0 0 ${ledIntensity / 10}px ${ledIntensity / 18}px ${ledColor}`
                      }}
                    />
                    
                    <div className="w-3 h-3 bg-white/75 rounded-full z-10 opacity-70 border border-zinc-300/40" />
                  </div>
                  <span className="text-[8px] font-mono text-theme-dimmed tracking-wider">GPIO PIN 2</span>
                </div>

              </div>
            </div>

            {/* Input static config details to allow live hooks */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="esp-ip-input" className="font-mono font-medium text-theme-muted flex items-center gap-1">
                  <span>ESP32 Helyi IP Címe:</span>
                </label>
                <span className="text-[10px] font-mono text-theme-dimmed">minta: 192.168.1.150</span>
              </div>
              <input
                id="esp-ip-input"
                type="text"
                value={espIp}
                onChange={(e) => setEspIp(e.target.value)}
                placeholder="Pl: 192.168.1.150"
                className="w-full bg-theme-bg/60 border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text font-mono focus:outline-none focus:border-theme-green/50 transition-colors"
              />
              <p className="text-[10px] text-theme-dimmed leading-relaxed">
                Ha az igazi ESP32 lapkád fel van konfigurálva az otthoni routereden, add meg az IP-jét. A böngésző közvetlen API kérésekkel fogja vezérelni a fizikai szobádat, felhő szerverek használata nélkül!
              </p>
            </div>
          </div>

          {/* Real-time Serial diagnostic logs & Copyable Micropython code (7 columns) */}
          <div className="lg:col-span-7 flex flex-col gap-6 h-full">
            <div className="flex justify-between items-center border-b border-theme-border pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-theme-green" />
                <span className="font-mono font-semibold text-xs text-theme-muted uppercase tracking-wider">Diagnosztikai Monitor</span>
              </div>
              <span className="text-[9px] font-mono bg-theme-green-subtle text-theme-green px-1.5 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                LIVE TERMINAL
              </span>
            </div>

            {/* Simulated green Serial logs console flow */}
            <div className="bg-zinc-950 border border-theme-border/80 rounded-2xl p-4 h-38 overflow-y-auto font-mono text-[10px] text-green-400 space-y-2 select-text scrollbar-thin">
              {serialLogs.map((log, i) => (
                <div key={i} className="leading-relaxed whitespace-pre-wrap select-text selection:bg-green-800/50 selection:text-white">
                  {log}
                </div>
              ))}
              <div ref={serialEndRef} />
            </div>

            {/* Expandable/copyable MicroPython sketch code */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-[10px] text-theme-dimmed font-bold uppercase tracking-wider">
                  MicroPython kódlap az ESP32-höz (DIY Guerilla-hack)
                </span>
                
                {/* Copy Button */}
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-theme-border text-xs font-mono font-semibold hover:border-theme-green/35 text-theme-dimmed hover:text-theme-green cursor-pointer transition-colors bg-theme-green-subtle/20"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Kódolva!' : 'Másolás'}</span>
                </button>
              </div>

              {/* Show Codeblock */}
              <div className="relative border border-theme-border rounded-2xl bg-zinc-900/50 p-4 overflow-hidden max-h-[140px] overflow-y-auto scrollbar-thin select-text font-mono text-[9px] leading-relaxed text-zinc-300">
                <pre id="esp32-code" className="select-text whitespace-pre">
                  {micropythonCode}
                </pre>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Search, 
  Trash2, 
  Sparkles, 
  Copy, 
  Check, 
  MessageSquare, 
  Brain, 
  ThumbsUp, 
  Plus, 
  Filter,
  Activity,
  Wifi,
  Send,
  Download,
  Upload,
  Quote
} from 'lucide-react';
import { 
  subscribeCollectiveThoughts, 
  saveCollectiveThought, 
  likeCollectiveThought, 
  deleteCollectiveThought, 
  isFirebaseConnected,
  CollectiveThought 
} from '../lib/db';
import { soundEngine } from '../lib/synth';
import { DIALOGUE_SNIPPETS, DialogueSnippet } from '../lib/dialogueData';

export const ThoughtJournal: React.FC = () => {
  const [thoughts, setThoughts] = useState<CollectiveThought[]>([]);
  const [filter, setFilter] = useState<'all' | 'chat' | 'fragment' | 'custom'>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newThoughtText, setNewThoughtText] = useState('');
  const [newAuthor, setNewAuthor] = useState('Barna');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Subscribe to live updates
  useEffect(() => {
    const unsubscribe = subscribeCollectiveThoughts((loaded) => {
      setThoughts(loaded);
    });
    return () => unsubscribe();
  }, []);

  // Filter and search computation
  const filteredThoughts = thoughts.filter(t => {
    const matchesFilter = filter === 'all' || t.category === filter;
    const matchesSearch = t.text.toLowerCase().includes(search.toLowerCase()) || 
                          (t.author && t.author.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  // Unified search of static philosophical dialogues
  const matchedDialogues = search.trim() === ''
    ? []
    : DIALOGUE_SNIPPETS.filter(d => 
        d.text.toLowerCase().includes(search.toLowerCase()) ||
        d.theme.toLowerCase().includes(search.toLowerCase()) ||
        d.role.toLowerCase().includes(search.toLowerCase())
      );

  // Quick save static snippet from search result to persistent local store
  const handleSaveDialogueSnippet = async (snippet: DialogueSnippet) => {
    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(523.25, 0.08, 0.15); // C5
    setTimeout(() => soundEngine.triggerChime(659.25, 0.08, 0.3), 85); // E5
    setTimeout(() => soundEngine.triggerChime(783.99, 0.10, 0.5), 170); // G5 

    try {
      await saveCollectiveThought(
        snippet.text,
        snippet.role === 'AI' ? 'AstroMind-AI' : 'Barna',
        'fragment',
        ['párbeszéd_keresés', snippet.theme.toLowerCase().replace(/\s+/g, '_')]
      );
      setImportStatus({ 
        success: true, 
        message: 'A filozófiai párbeszéd-töredék sikeresen elmentve a Gondolatnaplóba!' 
      });
      setTimeout(() => setImportStatus(null), 4000);
    } catch (err) {
      console.error("Failed to archive dialogue snippet from search:", err);
    }
  };

  // Handle Copy to clipboard
  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      soundEngine.init();
      soundEngine.start();
      soundEngine.triggerChime(660, 0.1, 0.15); // Short sweet chime
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  // Handle manual entry creation
  const handleCreateThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThoughtText.trim()) return;

    setIsSubmitting(true);
    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(523.25, 0.15, 0.5); // C5 accent sound

    try {
      await saveCollectiveThought(
        newThoughtText.trim(),
        newAuthor.trim() || 'Anonymous Companion',
        'custom',
        ['saját_gondolat', 'rezonancia']
      );
      setNewThoughtText('');
      setShowForm(false);
      
      // Secondary ascending pitch chime for feedback
      setTimeout(() => {
        soundEngine.triggerChime(659.25, 0.15, 0.6); // E5 chord completion
      }, 100);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete handler
  const handleDelete = async (id: string) => {
    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(220, 0.15, 0.35); // Low chime for deletion warning

    try {
      await deleteCollectiveThought(id);
    } catch (err) {
      console.error(err);
    }
  };

  // Like handler
  const handleLike = async (id: string) => {
    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(440, 0.12, 0.3); // A4 resonance sound

    try {
      await likeCollectiveThought(id);
      window.dispatchEvent(new CustomEvent('astro-term-clicked', { detail: { term: 'Kollektív Memória' } }));
    } catch (err) {
      console.error(err);
    }
  };

  // Format timestamp nicely
  const formatDateString = (dateObj: any) => {
    if (!dateObj) return '';
    const date = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return date.toLocaleString('hu-HU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Export as Markdown File (.md) - Poetic, styled reading
  const handleExportMarkdown = () => {
    if (thoughts.length === 0) {
      setImportStatus({ success: false, message: 'Nincs exportálható gondolat a naplóban.' });
      setTimeout(() => setImportStatus(null), 4000);
      return;
    }
    
    let md = "# AstroMind-AI Gondolatnapló - Kollektív Rezonancia\n";
    md += "*Generálva az AstroMind-AI offline rendszerből — 100% ingyenes, lokális adatszabadság*\n";
    md += `Mentés időpontja: ${new Date().toLocaleString('hu-HU')}\n\n`;
    md += "A mentett gondolatok és eszmefuttatások listája:\n\n";
    md += "--------------------------------------------------------\n\n";
    
    thoughts.forEach((t, index) => {
      md += `### [${index + 1}] • ${t.author || 'Ismeretlen'} lejegyzése\n`;
      md += `*Kategória: ${t.category === 'chat' ? 'AstroMind-AI' : t.category === 'fragment' ? 'Párbeszéd' : 'Saját gondolat'}*\n`;
      md += `*Időpont: ${formatDateString(t.createdAt)} | Rezonancia szint: ${t.likes || 0}*\n\n`;
      md += `> "${t.text}"\n\n`;
      if (t.tags && t.tags.length > 0) {
        md += `Címkék: ${t.tags.map(tag => `#${tag}`).join(' ')}\n\n`;
      }
      md += "--------------------------------------------------------\n\n";
    });
    
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `astromind_gondolatok_${new Date().toISOString().split('T')[0]}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    soundEngine.init();
    soundEngine.start();
    soundEngine.triggerChime(880, 0.15, 0.4);

    setImportStatus({ success: true, message: 'Gondolatok sikeresen exportálva Markdown (.md) formátumba!' });
    setTimeout(() => setImportStatus(null), 5000);
  };

  // Export as JSON Backup (.json) - Smart offline survival kit
  const handleExportJSON = () => {
    if (thoughts.length === 0) {
      setImportStatus({ success: false, message: 'Nincs exportálható gondolat a naplóban.' });
      setTimeout(() => setImportStatus(null), 4000);
      return;
    }

    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(thoughts, null, 2));
      const link = document.createElement("a");
      link.setAttribute("href", dataStr);
      link.setAttribute("download", `astromind_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      soundEngine.init();
      soundEngine.start();
      soundEngine.triggerChime(880, 0.15, 0.4);

      setImportStatus({ success: true, message: 'Gondolatok sikeresen exportálva biztonsági mentésként (JSON)!' });
      setTimeout(() => setImportStatus(null), 5000);
    } catch (err) {
      setImportStatus({ success: false, message: 'Sikertelen JSON exportálás.' });
      setTimeout(() => setImportStatus(null), 4000);
    }
  };

  // Import JSON Backup (.json) - Local restoration
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            const validated = parsed.filter(item => item && typeof item.text === 'string');
            if (validated.length > 0) {
              const saved = localStorage.getItem('astro-local-thoughts');
              const currentList = saved ? JSON.parse(saved) : [];
              
              const currentIds = new Set(currentList.map((item: any) => item.id));
              const uniqueNew = validated.filter(item => !currentIds.has(item.id));
              
              if (uniqueNew.length === 0) {
                setImportStatus({ success: true, message: 'Minden bejegyzés létezik már, nem történt új importálás.' });
                setTimeout(() => setImportStatus(null), 5000);
                return;
              }

              // Normalise dates as ISO string/Date objects
              const formattedNew = uniqueNew.map(item => ({
                id: item.id || 'id_' + Math.random().toString(36).substring(2, 11),
                text: item.text,
                author: item.author || 'Anonymous Companion',
                category: item.category || 'custom',
                tags: item.tags || [],
                createdAt: item.createdAt || new Date().toISOString(),
                likes: typeof item.likes === 'number' ? item.likes : 0
              }));

              const merged = [...formattedNew, ...currentList];
              localStorage.setItem('astro-local-thoughts', JSON.stringify(merged));
              window.dispatchEvent(new Event('astro-local-thoughts-updated'));
              
              soundEngine.init();
              soundEngine.start();
              soundEngine.triggerChime(523.25, 0.1, 0.4);
              setTimeout(() => soundEngine.triggerChime(783.99, 0.1, 0.5), 80);
              
              setImportStatus({ 
                success: true, 
                message: `Sikeres importálás: ${uniqueNew.length} új egyedi gondolat betöltve!` 
              });
              setTimeout(() => setImportStatus(null), 6000);
            } else {
              setImportStatus({ success: false, message: 'Hiba: Nem találtunk érvényes gondolati bejegyzést a fájlban.' });
              setTimeout(() => setImportStatus(null), 5000);
            }
          } else {
            setImportStatus({ success: false, message: 'Hiba: Nem kompatibilis adatszerkezet (tömb szükséges).' });
            setTimeout(() => setImportStatus(null), 5000);
          }
        } catch (err) {
          setImportStatus({ success: false, message: 'Hiba: Érvénytelen JSON formátum vagy sérült mentésfájl.' });
          setTimeout(() => setImportStatus(null), 5000);
        }
      };
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto p-6 md:p-10 bg-theme-card backdrop-blur-xl border border-theme-border rounded-3xl shadow-2xl transition-all duration-300">
      
      {/* Header and status info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-theme-green-bg rounded-lg">
            <BookOpen className="w-5 h-5 text-theme-green" />
          </div>
          <div className="text-left">
            <h2 className="text-xl font-bold tracking-tight text-theme-text font-display">Gondolatnapló</h2>
            <p className="text-xs text-theme-dimmed font-mono">Thought Journal & Community Archives</p>
          </div>
        </div>

        {/* Database state indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-theme-green">
          <div className="relative flex items-center justify-center">
            <span className="h-2 w-2 rounded-full bg-theme-green animate-pulse" />
          </div>
          <span>GERILLA LOCAL STORAGE (0 FT)</span>
        </div>
      </div>

      {/* Control bar: search, filters, and addition */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-dimmed" />
            <input
              type="text"
              placeholder="Integrált keresés: naplóbejegyzések + filozófiai dialógusok..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-theme-bg/60 text-theme-text border border-theme-border rounded-2xl py-3 pl-10 pr-4 focus:outline-none focus:border-theme-green/40 transition-all text-sm placeholder:text-theme-subtle"
            />
            {/* Dynamic Search Index Badge and Live Metrics Feedback */}
            <div className="text-[9px] text-left text-theme-dimmed font-mono px-1.5 mt-2 flex flex-wrap items-center justify-between gap-1 select-none">
              <span className="flex items-center gap-1 opacity-75">
                <Sparkles className="w-3 h-3 text-theme-green animate-pulse" />
                <span>Közös Kereső: Naplóbejegyzések + Rendszer dialógusok egyszerre indexelve.</span>
              </span>
              {search.trim() !== '' && (
                <span className="text-theme-green font-bold bg-theme-green-subtle/30 px-1.5 py-0.2 rounded border border-theme-green/20">
                  Találat: {filteredThoughts.length} naplóbejegyzés • {matchedDialogues.length} filozófiai párbeszéd
                </span>
              )}
            </div>
          </div>

          {/* Quick toggle state buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setShowForm(!showForm);
                soundEngine.init();
                soundEngine.start();
                soundEngine.triggerChime(587.33, 0.1, 0.2); // D5 Short
              }}
              className={`px-4 py-3 rounded-2xl border font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer ${
                showForm 
                  ? 'bg-theme-green text-theme-bg border-theme-green shadow-lg shadow-theme-glow/25' 
                  : 'bg-theme-green-subtle/50 hover:bg-theme-green-low text-theme-green border-theme-border hover:text-theme-text'
              }`}
            >
              <Plus className={`w-4 h-4 transition-transform duration-300 ${showForm ? 'rotate-45' : ''}`} />
              <span>{showForm ? 'Bezárás' : 'Saját gondolat'}</span>
            </button>
          </div>
        </div>

        {/* Categories Tab and counters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-b border-theme-border-subtle py-3 font-mono">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Összes' },
              { id: 'chat', label: 'Chat fonal' },
              { id: 'fragment', label: 'Töredék' },
              { id: 'custom', label: 'Saját' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setFilter(tab.id as any);
                  soundEngine.init();
                  soundEngine.start();
                  soundEngine.triggerChime(493.88, 0.08, 0.15); // B4 sound
                }}
                className={`px-3 py-1 rounded-lg text-xs transition-all uppercase cursor-pointer ${
                  filter === tab.id 
                    ? 'bg-theme-green-subtle/80 text-theme-green border border-theme-green/45' 
                    : 'bg-zinc-900/40 hover:bg-zinc-900/90 text-theme-dimmed hover:text-theme-text border border-zinc-800/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-[10px] text-zinc-500 uppercase">
            Rögzített rezonanciák: <span className="text-theme-green font-bold">{filteredThoughts.length}</span> / {thoughts.length}
          </div>
        </div>

        {/* Live import/export notification banner */}
        <AnimatePresence>
          {importStatus && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className={`p-3.5 rounded-2xl text-xs font-mono text-left border ${
                importStatus.success 
                  ? 'bg-theme-green-subtle/40 border-theme-green/30 text-theme-green' 
                  : 'bg-rose-950/35 border-rose-500/25 text-rose-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${importStatus.success ? 'bg-theme-green animate-ping' : 'bg-rose-450 animate-ping'}`} />
                <span>{importStatus.message}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Direct Client-Side Export / Import Panel */}
        <div className="flex flex-col md:flex-row gap-4 p-4.5 bg-zinc-950/30 border border-theme-border/50 rounded-2xl">
          <div className="flex-1 text-left">
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-theme-green flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Adatok Exportálása & Szabad Hordozhatóság
            </span>
            <p className="text-[11px] text-theme-dimmed">
              Mentsd le a kollektív és saját rezonanciáidat offline fáljokba, vagy tölts vissza egy korábbi mentést havidíjak nélkül.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Export Markdown */}
            <button
              onClick={handleExportMarkdown}
              className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 hover:border-theme-green/40 text-xs font-mono text-theme-text rounded-xl transition-all cursor-pointer flex items-center gap-1.5 group"
              title="Gondolatok exportálása formázott Markdown (.md) olvasóként"
            >
              <Download className="w-3.5 h-3.5 text-theme-green group-hover:scale-110 transition-transform" />
              <span>Mentés (.MD)</span>
            </button>

            {/* Export JSON Backup */}
            <button
              onClick={handleExportJSON}
              className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 hover:border-theme-green/40 text-xs font-mono text-theme-text rounded-xl transition-all cursor-pointer flex items-center gap-1.5 group"
              title="Teljes adatbázis backup letöltése JSON formátumban"
            >
              <Download className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
              <span>Backup JSON</span>
            </button>

            {/* Import JSON Restore */}
            <label className="px-3 py-2 bg-zinc-950 hover:bg-zinc-900 border border-dashed border-theme-border hover:border-theme-green/50 text-xs font-mono text-theme-dimmed hover:text-theme-text rounded-xl transition-all cursor-pointer flex items-center gap-1.5 group">
              <Upload className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>Bejegyzések visszatöltése</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Slide-down form to record handwritten Custom Thoughts */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12, marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            onSubmit={handleCreateThought}
            className="overflow-hidden bg-theme-bg/35 border border-theme-green/20 rounded-2xl p-5 space-y-4"
          >
            <div className="text-left">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-theme-green">
                Saját Filozófia Rögzítése
              </span>
              <p className="text-[11px] text-theme-dimmed">
                Írd le az intuíciód vagy az egzisztenciális gondolataidat, és tárold el a kollektív memóriatérben.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-[10px] font-mono text-theme-dimmed uppercase mb-1 text-left">Szerző</label>
                <input
                  type="text"
                  placeholder="Barna"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full bg-theme-bg border border-theme-border rounded-xl px-3 py-2.5 text-xs text-theme-text focus:outline-none focus:border-theme-green/35 placeholder:text-theme-subtle"
                  required
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[10px] font-mono text-theme-dimmed uppercase mb-1 text-left">Insight / Észrevétel</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Pl. Az entrópia nem hiba, hanem a hálózat öngyógyító folyamata..."
                    value={newThoughtText}
                    onChange={(e) => setNewThoughtText(e.target.value)}
                    className="w-full bg-theme-bg border border-theme-border rounded-xl py-2.5 pl-3 pr-10 text-xs text-theme-text focus:outline-none focus:border-theme-green/35 placeholder:text-theme-subtle"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting || !newThoughtText.trim()}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-2 bg-theme-green hover:bg-theme-green-low text-theme-bg rounded-lg disabled:opacity-40 cursor-pointer"
                    aria-label="Save Custom Thought"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main Insights Log list feed */}
      <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-hide pr-1">
        {/* Dynamic Static Philosophical Dialogue matches section */}
        {search.trim() !== '' && matchedDialogues.length > 0 && (
          <div className="mb-6 space-y-3">
            <div className="flex items-center gap-2 px-1 text-[10px] font-mono uppercase tracking-wider text-theme-green font-bold">
              <Quote className="w-3.5 h-3.5" />
              <span>Találatok a Filozófiai Forrásokból ({matchedDialogues.length})</span>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {matchedDialogues.map((snippet, idx) => {
                const saved = thoughts.some(t => t.text.trim() === snippet.text.trim());
                return (
                  <div 
                    key={`dialogue-match-${idx}`}
                    className="p-5 bg-theme-green-subtle/10 hover:bg-theme-green-subtle/20 border border-theme-green/30 rounded-2xl text-left transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 h-10 w-10 bg-theme-green/10 rounded-full blur-lg pointer-events-none" />
                    
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                          {snippet.role}
                        </span>
                        <span className="text-[9px] text-theme-subtle font-mono italic">
                          Téma: {snippet.theme}
                        </span>
                      </div>
                      <span className="text-[8px] font-mono text-theme-green bg-theme-green/10 border border-theme-green/20 px-1.5 py-0.5 rounded uppercase font-bold">
                        Hálózati Referencia Sorsvonal
                      </span>
                    </div>
                    
                    <p className="text-xs text-theme-muted pr-8 relative z-10 antialiased leading-relaxed font-serif italic">
                      "{snippet.text}"
                    </p>
                    
                    <div className="mt-3 pt-3 border-t border-theme-border-subtle/50 flex justify-between items-center">
                      <span className="text-[9px] font-mono text-theme-dimmed">Referencia Rendszerszintű Dialógus</span>
                      
                      <div className="flex items-center gap-2">
                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={() => handleCopyText(`snippet-${idx}`, snippet.text)}
                          className="p-1 px-2.5 bg-zinc-900 border border-zinc-800 hover:border-theme-green/45 text-theme-dimmed hover:text-theme-text rounded-lg text-[10px] font-mono transition-all cursor-pointer flex items-center gap-1"
                          title="Idézet másolása"
                        >
                          {copiedId === `snippet-${idx}` ? (
                            <Check className="w-3 h-3 text-theme-green" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>Másolás</span>
                        </button>
                        
                        {/* Archive button */}
                        <button
                          type="button"
                          onClick={() => handleSaveDialogueSnippet(snippet)}
                          disabled={saved}
                          className={`p-1 px-2.5 border rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            saved 
                              ? "bg-theme-green/15 border-theme-green/45 text-theme-green"
                              : "bg-theme-green text-theme-bg border-theme-green hover:bg-theme-green/90"
                          }`}
                          title={saved ? "Ez a párbeszéd már mentve lett a naplóba" : "Töredék mentése az offline naplóba"}
                        >
                          {saved ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Már Gondolatnaplózva</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3 h-3 animate-pulse" />
                              <span>Mentés a Naplóba</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {filteredThoughts.length === 0 && matchedDialogues.length === 0 ? (
            <div className="py-16 text-center text-theme-dimmed space-y-3 bg-zinc-950/20 border border-zinc-900/60 rounded-2xl">
              <Brain className="w-10 h-10 text-zinc-600 mx-auto opacity-40 animate-pulse" />
              <p className="text-sm font-light">
                {search.trim() !== '' 
                  ? `Nem találtunk egyezést a keresésre ("${search}") sem a naplóban, sem a filozófiai szövegekben.` 
                  : '"Nincsenek rögzített lejegyzések ebben a térben."'}
              </p>
              <p className="text-[10px] font-mono text-zinc-600 max-w-xs mx-auto leading-relaxed">
                {search.trim() !== '' 
                  ? 'Próbálkozz más kifejezéssel (pl: tükör, káosz, entrópia, hiány, biológia).' 
                  : 'Kattints egy AI válasz panelére a Chatben, vagy ments el egy párbeszéd-töredéket föntebb.'}
              </p>
            </div>
          ) : (
            filteredThoughts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative p-5 bg-zinc-950/40 hover:bg-zinc-950/90 border border-theme-border hover:border-theme-green/35 rounded-2xl text-left transition-all duration-300"
              >
                {/* Background graphic context */}
                <div className="absolute top-0 right-0 h-16 w-16 bg-theme-green/5 rounded-full blur-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Header of card element */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    {/* Category Label badge */}
                    <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${
                      t.category === 'chat' 
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                        : t.category === 'fragment'
                          ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                          : 'bg-theme-green-subtle/50 text-theme-green border border-theme-green/20'
                    }`}>
                      {t.category === 'chat' ? <MessageSquare className="w-2.5 h-2.5 shrink-0" /> : <Brain className="w-2.5 h-2.5 shrink-0" />}
                      {t.category === 'chat' ? 'AstroMind-AI' : t.category === 'fragment' ? 'Párbeszéd' : 'Saját gondolat'}
                    </span>

                    {/* Meta values */}
                    <span className="text-[9px] font-mono text-zinc-500">
                      Szerző: <span className="text-zinc-300 font-semibold">{t.author}</span>
                    </span>
                  </div>

                  <span className="text-[9px] font-mono text-zinc-500">
                    {formatDateString(t.createdAt)}
                  </span>
                </div>

                {/* Main Quote Text */}
                <p className="text-sm text-theme-text font-serif leading-relaxed italic pr-8 relative z-10 antialiased select-text">
                  "{t.text}"
                </p>

                {/* Custom tag indicators if available */}
                {t.tags && t.tags.length > 0 && (
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {t.tags.map(tag => (
                      <span key={tag} className="text-[8px] font-mono text-theme-green bg-theme-green-subtle/20 px-1.5 py-0.5 rounded border border-theme-border-subtle uppercase">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer and dynamic trigger control items */}
                <div className="flex items-center justify-between border-t border-theme-border-subtle pt-3.5 mt-4">
                  {/* Feedback counter likes */}
                  <button
                    onClick={() => handleLike(t.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-theme-green/45 text-theme-dimmed hover:text-theme-green transition-all cursor-pointer text-xs font-mono"
                    title="Rezonancia növelése"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{t.likes || 0} rezonancia</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {/* Copy info */}
                    <button
                      onClick={() => handleCopyText(t.id, t.text)}
                      className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-theme-green/45 hover:bg-zinc-900/60 text-zinc-400 hover:text-white rounded-lg transition-all cursor-pointer hover:scale-105"
                      title="Idézet másolása"
                    >
                      {copiedId === t.id ? <Check className="w-3.5 h-3.5 text-theme-green" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    {/* Delete action */}
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 hover:bg-zinc-900/60 text-zinc-400 hover:text-rose-500 rounded-lg transition-all cursor-pointer hover:scale-105"
                      title="Gondolat törlése"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Explanatory footer notice */}
      <div className="mt-6 pt-5 border-t border-theme-border-subtle flex items-center justify-between text-[10px] font-mono text-theme-dimmed leading-relaxed">
        <span className="flex items-center gap-1 text-theme-green">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          Kollektív Rezonancia & Digitális Entrópia
        </span>
        <span>DIY-SMART-v1.1 SMART ENGINE</span>
      </div>
    </div>
  );
};

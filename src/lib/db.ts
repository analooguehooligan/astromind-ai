/**
 * AstroMind-AI Local Memory Engine
 * 100% Offline, LocalStorage-only data persistence.
 * Zero expensive cloud databases, zero Firestore APIs, absolute guerilla performance.
 */

export interface CollectiveThought {
  id: string;
  text: string;
  author: string;
  category: 'fragment' | 'chat' | 'custom';
  tags: string[];
  createdAt: Date;
  likes: number;
}

export interface ResonanceTopic {
  id: string;
  category: string;
  count: number;
  updatedAt: Date;
}

export const isFirebaseConnected = false;

// Low-level helper to generate clean collection paths & custom safe IDs
export const generateSafeId = () => {
  return 'id_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

/**
 * Saves a new philosophical thought/archive trace
 */
export const saveCollectiveThought = async (
  text: string, 
  author: string = "Anonymous Companion", 
  category: 'fragment' | 'chat' | 'custom' = 'custom',
  tags: string[] = []
): Promise<void> => {
  const id = generateSafeId();
  const newThought = {
    id,
    text,
    author: author.trim() || "Anonymous Companion",
    category,
    tags,
    createdAt: new Date().toISOString(),
    likes: 0
  };

  try {
    const saved = localStorage.getItem('astro-local-thoughts');
    const list = saved ? JSON.parse(saved) : [];
    list.unshift(newThought);
    localStorage.setItem('astro-local-thoughts', JSON.stringify(list));
    
    // Dispatch custom local update event to refresh UI
    window.dispatchEvent(new Event('astro-local-thoughts-updated'));
  } catch (err) {
    console.error("Local storage write error:", err);
  }
};

/**
 * Live listens to collective thoughts list updates
 */
export const subscribeCollectiveThoughts = (
  callback: (thoughts: CollectiveThought[]) => void
): (() => void) => {
  const fetchLocal = () => {
    try {
      const saved = localStorage.getItem('astro-local-thoughts');
      const list = saved ? JSON.parse(saved) : [];
      const formatted: CollectiveThought[] = list.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt)
      }));
      callback(formatted);
    } catch (err) {
      console.error("Local storage read error:", err);
    }
  };

  fetchLocal();
  window.addEventListener('astro-local-thoughts-updated', fetchLocal);
  return () => {
    window.removeEventListener('astro-local-thoughts-updated', fetchLocal);
  };
};

/**
 * Increments the feedback/resonance likes counts of a specific thought
 */
export const likeCollectiveThought = async (id: string): Promise<void> => {
  try {
    const saved = localStorage.getItem('astro-local-thoughts');
    if (saved) {
      const list = JSON.parse(saved);
      const index = list.findIndex((item: any) => item.id === id);
      if (index !== -1) {
        list[index].likes = (list[index].likes || 0) + 1;
        localStorage.setItem('astro-local-thoughts', JSON.stringify(list));
        window.dispatchEvent(new Event('astro-local-thoughts-updated'));
      }
    }
  } catch (err) {
    console.error("Local storage like error:", err);
  }
};

/**
 * Deletes a collective thought/journal entry from the persistent database
 */
export const deleteCollectiveThought = async (id: string): Promise<void> => {
  try {
    const saved = localStorage.getItem('astro-local-thoughts');
    if (saved) {
      const list = JSON.parse(saved);
      const filtered = list.filter((item: any) => item.id !== id);
      localStorage.setItem('astro-local-thoughts', JSON.stringify(filtered));
      window.dispatchEvent(new Event('astro-local-thoughts-updated'));
    }
  } catch (err) {
    console.error("Local storage delete error:", err);
  }
};

/**
 * Triggers/records a resonance click for a custom category
 */
export const recordResonanceClick = async (category: string): Promise<void> => {
  const cleanId = category.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  if (!cleanId) return;

  try {
    const saved = localStorage.getItem('astro-local-resonance');
    const list = saved ? JSON.parse(saved) : [];
    const index = list.findIndex((item: any) => item.id === cleanId);
    
    if (index !== -1) {
      list[index].count++;
      list[index].updatedAt = new Date().toISOString();
    } else {
      list.push({
        id: cleanId,
        category,
        count: 1,
        updatedAt: new Date().toISOString()
      });
    }
    
    localStorage.setItem('astro-local-resonance', JSON.stringify(list));
    window.dispatchEvent(new Event('astro-local-resonance-updated'));
  } catch (err) {
    console.error("Local storage click record error:", err);
  }
};

/**
 * Subscribes to live updates of the Resonance telemetry (rezonancia-térkép)
 */
export const subscribeResonanceTelemetry = (
  callback: (topics: ResonanceTopic[]) => void
): (() => void) => {
  const fetchLocal = () => {
    try {
      const saved = localStorage.getItem('astro-local-resonance');
      const list = saved ? JSON.parse(saved) : [];
      const formatted: ResonanceTopic[] = list.map((item: any) => ({
        ...item,
        updatedAt: new Date(item.updatedAt)
      }));
      formatted.sort((a, b) => b.count - a.count);
      callback(formatted);
    } catch (err) {
      console.error("Local storage read error for resonance:", err);
    }
  };

  fetchLocal();
  window.addEventListener('astro-local-resonance-updated', fetchLocal);
  return () => {
    window.removeEventListener('astro-local-resonance-updated', fetchLocal);
  };
};

/**
 * Helper to populate initial default resonance data if empty
 */
export const seedInitialResonanceIfEmpty = async () => {
  const initialTopics = [
    "Entrópia", 
    "Káosz", 
    "Tudatosság", 
    "Kollektív Memória", 
    "Micélium", 
    "Tükörterem", 
    "Szintetizátor",
    "Guerilla-Hack"
  ];
  
  try {
    const saved = localStorage.getItem('astro-local-resonance');
    if (!saved || JSON.parse(saved).length === 0) {
      const list = initialTopics.map(topic => ({
        id: topic.toLowerCase().replace(/[^a-z0-9_-]/g, '_'),
        category: topic,
        count: Math.floor(Math.random() * 8) + 3, // Seed some visual values on local loading
        updatedAt: new Date().toISOString()
      }));
      localStorage.setItem('astro-local-resonance', JSON.stringify(list));
      window.dispatchEvent(new Event('astro-local-resonance-updated'));
    }
  } catch (e) {
    console.error("Resonance seeding failed:", e);
  }
};

// Auto seed local storage values
setTimeout(() => {
  seedInitialResonanceIfEmpty();
}, 200);

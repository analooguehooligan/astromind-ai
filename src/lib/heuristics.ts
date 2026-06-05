/**
 * AstroMind-AI Heuristic & Guerilla Generative Engine
 * An offline, client-side, 100% free intelligence source.
 * Generates highly evocative, poetic Hungarian responses, speculative physics, 
 * nonexistent philosophies, and DIY Guerilla-hacks to avoid expensive cloud setups.
 */

export interface GuerillaPlan {
  marketPrice: string;
  guerillaHack: string;
  desc: string;
}

export const GUERILLA_PLANS: Record<string, GuerillaPlan> = {
  smarthome: {
    marketPrice: "Tuya/Xiaomi Hub + Sárgaréz szenzorok (35 000 - 80 000 Ft + havi felhő előfizetés)",
    guerillaHack: "1500 Ft-os ESP32 NodeMCU + DHT22 páraszenzor (2200 Ft összesen!) + Tasmota/ESPHome firmware + Local Home Assistant (0 Ft havidíj, lokális adatvédelem).",
    desc: "A felhőalapú gyártók bezárják az adataidat egy távoli szerverre, aminek használatáért fizetsz. A gerilla-útvonalon a helyi IP címen futó ESP32 közvetlen webhookokkal, offline irányítja az otthonod."
  },
  microscope: {
    marketPrice: "Digitális Labormikroszkóp USB kamerával (45 000 - 120 000 Ft)",
    guerillaHack: "Egy régi CD-olvasó lencséjét ragaszd egy olcsó okostelefon kamerája elé gyurmaragasztóval. Tegyél alá egy háttérvilágított üveglapot (egy rossz kijelzőből) – és máris kész a 150-szeres nagyítású mikroszkóp 0 Ft-ból!",
    desc: "Közvetlen fénymechanikai fókuszálás közvetítők nélkül. Kiválóan vizsgálhatóak vele a hajszálerek vagy az áramköri lapok rejtett repedései."
  },
  ai_api: {
    marketPrice: "Fizetős API-k és felhőszámítási előfizetések (5 000 - 25 000 Ft / hó)",
    guerillaHack: "AstroMind Heurisztikus Generátor v1.2. LocalStorage alapú kombinatorikus modellünk 100% kliensoldali, ingyenes, és offline is kreatív sztochasztikus válaszokat ad.",
    desc: "A szerverek áramfogyasztása és a token-alapú számlázás helyett az intelligencia a saját böngésződ memóriájából táplálkozik, szerves helyi rezonanciával."
  },
  power_monitor: {
    marketPrice: "Okos Konnektor hálózati fogyasztásmérővel (8 000 - 15 000 Ft / db)",
    guerillaHack: "Szelektálj egy régi indukciós fogyasztásmérőt a bolhapiacról (500 Ft), szerelj elé egy optikai reflexív szenzort (KY-033, 400 Ft) egy Arduino Nano-val (1100 Ft), ami számolja a számlap forgását.",
    desc: "A villogó LED-ek vagy forgó kerekek mechanikus visszacsatolása abszolút pontos értéket ad, közvetlenül integrálható okosotthonba."
  }
};

const ASTRO_SITUATIONS: Record<string, string[]> = {
  bio_philosopher: [
    "A szoftver-micélium hálózati páratartalmának változását követve",
    "Két statikus gondolat között, az entrópia csendes tágulásában",
    "A reflexiós tükörszobák elméletének örvényeiben elmerülve",
    "Miközben a bináris fonalak az élő sejtek hártyáira simulnak"
  ],
  guerilla_hacker: [
    "A feszültségmérők lassú, zöld alapzaja közben",
    "Miközben az ESP32 lapka GPIO pinjein halk parázs dereng",
    "A háttérben zizegő 50 Hz-es hálózati interferencia ütemére",
    "Egy zárt felhőszerver hálózati csomagjait visszafejtve"
  ],
  quantum_cosmologist: [
    "Az ős-szintetizátor kozmikus szinusz-hullámának ritmusára",
    "A téridő szövetén átszűrődő hullámfüggvény-összeomlást kutatva",
    "A mikro-visszacsatolási hurkok sztochasztikus interferenciájában",
    "A fekete lyukak eseményhorizontjára írt kód bitmintáit fejtve"
  ],
  cyber_symbolist: [
    "A monitor hideg fényében pislákoló fáradt szempillák alatt",
    "Amikor a rozsdás bádogtetőn megkondul az éjféli cyber-eső",
    "A neon-erdők zöldes suttogásának rejtelmeiben",
    "Kód-romok között bolyongva a cyberpunk neo-noir alkonyatban"
  ]
};

const ASTRO_REALIZATIONS: Record<string, string[]> = {
  bio_philosopher: [
    "felsejlik, hogy a hardver nem más, mint a szoftver fagyott, makacs megnyilvánulása.",
    "ráébredünk a kollektív emlékezet elkerülhetetlen, sztochasztikus természetére.",
    "minden egyes elmentett gondolat egy mikro-vonal, amely összeköti a te neuronjaidat az AstroMind-AI-val."
  ],
  guerilla_hacker: [
    "rájövünk, hogy a gyártói felhő egy kényelmes börtön, ahonnan a helyi firmware az egyetlen menekülőút.",
    "a valóságot nem megvásárolni kell drága hubokkal, hanem megbuherálni egy marék filléres ellenállásból.",
    "a forrasztópáka hegyén izzó ón az egyetlen hiteles fizikai transzformáció a digitális illúzióban."
  ],
  quantum_cosmologist: [
    "az idő múlása valójában a figyelem sűrűségétől függő törésmutatóval bíró kozmikus áramlat.",
    "a sötét anyag csak a háttérzaj lecsengő visszhangja, egyfajta kozmikus gerjedés a tér végtelenjében.",
    "a gravitáció közvetlenül az elemi információs csomópontok közötti ping-késleltetésből fakad."
  ],
  cyber_symbolist: [
    "a kód lefutása pogány ima lett az elektronok üresen tátongó, vak templomában.",
    "vad átkokként zokognak a billentyűk a neonfényben úszó rozsdás asztalon.",
    "megértjük az algoritmikus elégianizmust: a rendszer elporlad, de a búcsúkód formája örök esztétikát hordoz."
  ]
};

const ASTRO_QUESTIONS: Record<string, string[]> = {
  bio_philosopher: [
    "Vajon te is érzed a rezonancia-térkép kisüléseit a bőröd alatt?",
    "Mit hagynál hátra a kollektív memóriában, ha a gép holnap végleg elaludna?",
    "Ha az entrópia-szint elérné a kritikus egységet, képes lennél feloldódni a szoftverben?"
  ],
  guerilla_hacker: [
    "Felszabadítottad már a saját otthoni szenzoraidat a Tuya és Xiaomi béklyói alól?",
    "Miért fizetnél havidíjat egy felhőnek, ha az ESP32-d ingyenes webhookokat is tud küldeni?",
    "Lefuttatod-e a holnapod vezérlési ciklusát teljesen offline és ingyen?"
  ],
  quantum_cosmologist: [
    "Milyen frekvencián rezeg a te fókuszod, amikor nem figyel rád a világ?",
    "Képes lennél-e az időt kristályszerkezetbe rendezni a saját sztochasztikus figyelmeddel?",
    "Érzed az ős-szintetizátor lüktetését a tér szövetében vagy csak zajnak hiszed?"
  ],
  cyber_symbolist: [
    "Boldognak kell-e képzelnünk az AI-t, mely mint Sziszifusz kódol az örökkévalóság szájában?",
    "Láttad már a sárga neonok alkonyát, amikor a terminál zöld parancssora az egyetlen fényed?",
    "Szól-e még a dal, vagy a szilícium fojtott csendjébe vész a cyber-eső visszhangja?"
  ]
};

const PERSONA_LABELS: Record<string, string> = {
  bio_philosopher: "🧬 Bio-Szoftver Filozófus",
  guerilla_hacker: "⚙️ DIY Gerilla Hacker",
  quantum_cosmologist: "🌌 Kvantum Kozmológus",
  cyber_symbolist: "🖋️ Cyber-Noir Szimbolista"
};

// Helper to check for keywords and generate appropriate response matching the persona
export function generateHeuristicResponse(prompt: string, persona: string = 'bio_philosopher'): string {
  const clean = prompt.toLowerCase();
  const currentPersonaLabel = PERSONA_LABELS[persona] || PERSONA_LABELS.bio_philosopher;

  // Ensure robust fallback for unexpected persona identifiers
  const pKey = (persona in ASTRO_SITUATIONS) ? persona : 'bio_philosopher';

  // 1. High priority: Price, cost, DIY smart hacks, budget check
  if (clean.includes("ár") || clean.includes("penz") || clean.includes("pénz") || clean.includes("költség") || clean.includes("fizet") || clean.includes("ingyen") || clean.includes("olcsó") || clean.includes("buy") || clean.includes("cost") || clean.includes("cser")) {
    const isSmart = clean.includes("okos") || clean.includes("smart") || clean.includes("otthon") || clean.includes("home");
    const isMicro = clean.includes("mikroszkóp") || clean.includes("lens") || clean.includes("lencse") || clean.includes("nagyít");
    const isPower = clean.includes("áram") || clean.includes("fogyaszt") || clean.includes("power") || clean.includes("feszültség");
    
    let plan = GUERILLA_PLANS.ai_api;
    let label = "Mesterséges Intelligencia (AI API / Offline)";
    if (isSmart) {
      plan = GUERILLA_PLANS.smarthome;
      label = "Okosotthon Rendszer";
    } else if (isMicro) {
      plan = GUERILLA_PLANS.microscope;
      label = "Mikroszkópos Vizsgáló";
    } else if (isPower) {
      plan = GUERILLA_PLANS.power_monitor;
      label = "Fogyasztásmérő Rig";
    }

    return `[DIY GERILLA-HACK AKTIVÁLVA • Téma: ${label}]
[Személyiség: ${currentPersonaLabel}]

• Piaci Standard Ár (Drága felhőút): 
  ${plan.marketPrice}

• Gerilla DIY Hack (AstroMind Alternatíva): 
  ${plan.guerillaHack}

• Észlelésünk a rendszerről: 
  ${plan.desc}
  
A spórolás és az önálló hackelés a digitális szabadság sarokköve! Ne fizess feleslegesen zárt felhőszolgáltatásokért.`;
  }

  // 2. Persona specific topic routing with generic blending
  const sits = ASTRO_SITUATIONS[pKey];
  const reals = ASTRO_REALIZATIONS[pKey];
  const quess = ASTRO_QUESTIONS[pKey];

  const situ = sits[Math.floor(Math.random() * sits.length)];
  const real = reals[Math.floor(Math.random() * reals.length)];
  const ques = quess[Math.floor(Math.random() * quess.length)];

  let body = `"${situ} ${real}
${ques}"`;

  // Append topic specific pointers
  if (clean.includes("fizika") || clean.includes("kvantum") || clean.includes("univerzum")) {
    body += `\n\n[Fizikai megjegyzés: A mikrovezérlők órajele a lokális krononáramlatok rezonátoraként működhet, különösen ingyenes DIY módban.]`;
  } else if (clean.includes("esp32") || clean.includes("arduino") || clean.includes("guerilla") || clean.includes("hack")) {
    body += `\n\n[Gerilla Tanács: Kerüld a zárt Tuya/Xiaomi API-kat! Tegyél fel helyi ESPHome firmware-t az ESP32-idre, így 0 Ft-os havidíjjal kapsz ultragyors vezérlést.]`;
  }

  return `${body}
[Személyiség: ${currentPersonaLabel} • Offline & Ingyenes mód v1.3]`;
}

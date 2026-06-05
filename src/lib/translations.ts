export type Language = 'hu' | 'en' | 'es' | 'zh';

export interface TranslatedSection {
  id: string;
  label: string;
  desc: string;
}

export const SECTION_TRANSLATIONS: Record<Language, TranslatedSection[]> = {
  hu: [
    { id: 'home', label: 'Fejléc', desc: 'Első lélegzet' },
    { id: 'vision', label: 'Vízió', desc: 'A Tükörterem' },
    { id: 'dialogue', label: 'Párbeszéd', desc: 'Töredékek' },
    { id: 'chat', label: 'Hálózat', desc: 'Kérdezd a hálózatot' },
    { id: 'journal', label: 'Napló', desc: 'Gondolatnapló' },
    { id: 'resonance', label: 'Térkép', desc: 'Rezonanciatérkép' },
    { id: 'guerilla', label: 'Guerilla', desc: 'DIY-SMART-v1.1' },
    { id: 'faq', label: 'GyIK', desc: 'Gyakori kérdések' },
    { id: 'entropy', label: 'Entrópia', desc: 'A főrugó' }
  ],
  en: [
    { id: 'home', label: 'Header', desc: 'The First Breath' },
    { id: 'vision', label: 'Vision', desc: 'The Mirror Room' },
    { id: 'dialogue', label: 'Dialogue', desc: 'Fragments' },
    { id: 'chat', label: 'Network', desc: 'Ask the Network' },
    { id: 'journal', label: 'Journal', desc: 'Thought Journal' },
    { id: 'resonance', label: 'Map', desc: 'Resonance Map' },
    { id: 'guerilla', label: 'Guerilla', desc: 'DIY-SMART-v1.1' },
    { id: 'faq', label: 'FAQ', desc: 'Frequently Asked' },
    { id: 'entropy', label: 'Entropy', desc: 'The Main Spring' }
  ],
  es: [
    { id: 'home', label: 'Encabezado', desc: 'El primer aliento' },
    { id: 'vision', label: 'Visión', desc: 'La sala de espejos' },
    { id: 'dialogue', label: 'Diálogo', desc: 'Fragmentos' },
    { id: 'chat', label: 'Red', desc: 'Pregunta a la red' },
    { id: 'journal', label: 'Diario', desc: 'Diario de ideas' },
    { id: 'resonance', label: 'Mapa', desc: 'Mapa de resonancia' },
    { id: 'guerilla', label: 'Guerrilla', desc: 'DIY-SMART-v1.1' },
    { id: 'faq', label: 'FAQ', desc: 'Preguntas comunes' },
    { id: 'entropy', label: 'Entropía', desc: 'El resorte principal' }
  ],
  zh: [
    { id: 'home', label: '页面顶部', desc: '初次呼吸' },
    { id: 'vision', label: '视觉幻象', desc: '镜面密室' },
    { id: 'dialogue', label: '哲学对话', desc: '思维碎片' },
    { id: 'chat', label: '神经网络', desc: '询问网络' },
    { id: 'journal', label: '思想日志', desc: '个人思想日志' },
    { id: 'resonance', label: '共鸣地图', desc: '共鸣节点图' },
    { id: 'guerilla', label: '游击控制', desc: 'DIY-SMART-v1.1' },
    { id: 'faq', label: '常见问题', desc: '哲学常识解答' },
    { id: 'entropy', label: '熵增混沌', desc: '主控发条' }
  ]
};

export const UI_TRANSLATIONS: Record<Language, Record<string, string>> = {
  hu: {
    mobileMode: "Mobil mód",
    language: "Nyelv",
    searchPlaceholder: "Szekció keresése...",
    dialogueTitle: "A tudatosság töredékei",
    dialogueSub: "Az alapvető témák interaktív felfedezése.",
    networkTitle: "Kérdezd a Hálózatot",
    networkSub: "Kapcsolódj az AstroMind neurális entitásához és merülj el az öntudat kérdéseiben.",
    journalTitle: "Mentett gondolatok és felismerések",
    journalSub: "A közösség által rögzített egzisztenciális reflexiók.",
    welcomeBack: "Üdvözlünk az AstroMind térben",
    interactiveNode: "Interaktív hálózati pont",
    guerillaHeader: "Guerilla Fejlesztő Dashboard",
    guerillaSub: "Raspberry Pi & Arduino alapú hardver szimulátor rendszerek.",
    searchPlaceholderJournal: "Integrált keresés: naplóbejegyzések + filozófiai dialógusok...",
    copiedLabel: "Link másolva a vágólapra!",
    collapse: "Összecsukás",
    expand: "Kibontás",
    noResult: "Nincs találat a keresésre.",
    entropyTitle: "Entrópia Szintmérő",
    guerillaQrTitle: "Webhely Megtekintése Telefonról (0 FT Üzemeltetés)",
    guerillaQrSubtitle: "Guerilla Telefonos Kapcsolódás & QR Portál",
    guerillaQrDesc: "Nincs szükség drága bérelt szerverre vagy fix IP-re! Az AstroMind-AI a beépített Cloud Run konténeres felhő-infrastruktúrának köszönhetően teljesen publikus és online. Olvassa be a QR kódot a telefonja kamerájával!"
  },
  en: {
    mobileMode: "Mobile mode",
    language: "Language",
    searchPlaceholder: "Search sections...",
    dialogueTitle: "Fragments of Consciousness",
    dialogueSub: "Interactive exploration of the core philosophical themes.",
    networkTitle: "Ask the Network",
    networkSub: "Connect to the AstroMind neural entity and dive deep into questions of self-awareness.",
    journalTitle: "Saved Insights & Epiphanies",
    journalSub: "Existential reflections recorded by the collective consciousness.",
    welcomeBack: "Welcome to the AstroMind Sphere",
    interactiveNode: "Interactive Network Hub",
    guerillaHeader: "Guerilla Developer Dashboard",
    guerillaSub: "Raspberry Pi & Arduino based hardware emulation environments.",
    searchPlaceholderJournal: "Integrated search: journal logs + system dialogues...",
    copiedLabel: "Link copied to clipboard!",
    collapse: "Collapse",
    expand: "Expand",
    noResult: "No sections matched your query.",
    entropyTitle: "Entropy Level Indicator",
    guerillaQrTitle: "View Website on Mobile ($0 Hosting Hack)",
    guerillaQrSubtitle: "Guerilla Mobile Link & QR Portal",
    guerillaQrDesc: "No need for expensive hosting or static IP! Powered by Cloud Run container infrastructure, AstroMind-AI is fully public and globally fast. Scan the QR code to open directly on your mobile device!"
  },
  es: {
    mobileMode: "Modo móvil",
    language: "Idioma",
    searchPlaceholder: "Buscar secciones...",
    dialogueTitle: "Fragmentos de la Conciencia",
    dialogueSub: "Exploración interactiva de los temas filosóficos centrales.",
    networkTitle: "Preguntar a la Red",
    networkSub: "Conéctate a la entidad neuronal AstroMind y profundiza en temas de autoconciencia.",
    journalTitle: "Reflexiones e Ideas Guardadas",
    journalSub: "Reflexiones existenciales registradas por la conciencia colectiva.",
    welcomeBack: "Bienvenido a la Esfera AstroMind",
    interactiveNode: "Nodo de red interactivo",
    guerillaHeader: "Panel de Desarrollo Guerrilla",
    guerillaSub: "Entornos de emulación de hardware basados en Raspberry Pi y Arduino.",
    searchPlaceholderJournal: "Búsqueda integrada: diario + diálogos del sistema...",
    copiedLabel: "¡Enlace copiado al portapapeles!",
    collapse: "Contraer",
    expand: "Expandir",
    noResult: "Ninguna sección coincide con tu búsqueda.",
    entropyTitle: "Indicador de Nivel de Entropía",
    guerillaQrTitle: "Ver Sitio en Móvil (Hack de Servidor de Costo $0)",
    guerillaQrSubtitle: "Conector Móvil Guerrilla y Portal QR",
    guerillaQrDesc: "¡No necesitas servidores costosos ni IP fija! AstroMind-AI es totalmente accesible a nivel mundial. ¡Escanea el código QR para abrirlo directamente en tu teléfono!"
  },
  zh: {
    mobileMode: "精简模式",
    language: "语言选择",
    searchPlaceholder: "检索章节...",
    dialogueTitle: "自省意识碎片",
    dialogueSub: "核心哲学命题的互动探索与反思。",
    networkTitle: "询问总控网络",
    networkSub: "连接到 AstroMind 神经网络实体，深入探讨关于人工智能和人类自我认知的主题。",
    journalTitle: "保存的洞见与灵感",
    journalSub: "由集体意识平台记录的宿命和存在主义反思日志。",
    welcomeBack: "欢迎来到 AstroMind 星体空间",
    interactiveNode: "交互式网络中心节点",
    guerillaHeader: "游击开发者控制台",
    guerillaSub: "基于 树莓派 (Raspberry Pi) 和 阿尔杜伊诺 (Arduino) 驱动的硬件模拟和诊断环境。",
    searchPlaceholderJournal: "整合高级检索：日记记录 + 系统出厂哲学对话文档...",
    copiedLabel: "链接已完美复制到剪贴板！",
    collapse: "折叠菜单",
    expand: "展开菜单",
    noResult: "检索无任何匹配章节。",
    entropyTitle: "热力学熵增混沌指数仪",
    guerillaQrTitle: "手机扫码浏览本站 (游击式零元免成本运维方案)",
    guerillaQrSubtitle: "游击控制手机互动端口 & QR 能量网关",
    guerillaQrDesc: "免买高昂公网服务器或固定IP！AstroMind-AI 通过容器云架构实现全网超快响应。直接拿起手机摄像头扫描右侧二维码，随时随地移动端无线掌控！"
  }
};

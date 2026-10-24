// initialData.js - Clean Day-0 Starter Data for Aegis Personal OS

export const INITIAL_SUBJECTS = [
  {
    id: "ethique",
    name: "Éthique et lois des IT",
    code: "ETH",
    coefficient: 2.0,
    regime: "DS", // 20% CC + 40% DS1 + 40% DS2
    formats: ["COUR", "TD"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { attendance: null, participation: null, homework: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "eth-1", name: "Propriété intellectuelle & Logiciel libre", mastery: 0, status: "unstarted" },
      { id: "eth-2", name: "RGPD & Protection des données personnelles", mastery: 0, status: "unstarted" },
      { id: "eth-3", name: "Cybercriminalité & Responsabilité civile/pénale", mastery: 0, status: "unstarted" },
      { id: "eth-4", name: "Éthique de l'IA et algorithmes", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 6, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "conception_oo",
    name: "Conception orientée objet",
    code: "COO",
    coefficient: 1.0,
    regime: "EXAM", // 30% CC + 70% Final Exam
    formats: ["COUR", "TD"],
    confirmedGrades: {
      cc: null,
      exam: null,
      ccBreakdown: { attendance: null, tdQuizzes: null, project: null }
    },
    hypotheticalGrades: {
      cc: null,
      exam: null
    },
    topics: [
      { id: "coo-1", name: "Diagrammes de classes UML avancés", mastery: 0, status: "unstarted" },
      { id: "coo-2", name: "Diagrammes de séquence & Cas d'utilisation", mastery: 0, status: "unstarted" },
      { id: "coo-3", name: "Design Patterns (GoF): Factory, Singleton, Strategy", mastery: 0, status: "unstarted" },
      { id: "coo-4", name: "Principes SOLID", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 5, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "digital_marketing",
    name: "Digital Marketing",
    code: "MKT",
    coefficient: 1.0,
    regime: "DS",
    formats: ["COUR", "TD"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { attendance: null, presentation: null, participation: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "mkt-1", name: "Inbound Marketing & Tunnel de conversion", mastery: 0, status: "unstarted" },
      { id: "mkt-2", name: "SEO & Référencement naturel technique", mastery: 0, status: "unstarted" },
      { id: "mkt-3", name: "Analytics, KPIs & Attribution", mastery: 0, status: "unstarted" },
      { id: "mkt-4", name: "Stratégies Social Ads & SEA", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 4, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "fondement_ia",
    name: "Fondement de l'IA",
    code: "FIA",
    coefficient: 1.0,
    regime: "EXAM",
    formats: ["COUR"],
    confirmedGrades: {
      cc: null,
      exam: null,
      ccBreakdown: { attendance: null, continuousTest: null, homework: null }
    },
    hypotheticalGrades: {
      cc: null,
      exam: null
    },
    topics: [
      { id: "fia-1", name: "Recherche heuristique (A*, Minimax, Alpha-Beta)", mastery: 0, status: "unstarted" },
      { id: "fia-2", name: "Réseaux bayésiens & Raisonnement probabiliste", mastery: 0, status: "unstarted" },
      { id: "fia-3", name: "Introduction au Machine Learning (Régression & KNN)", mastery: 0, status: "unstarted" },
      { id: "fia-4", name: "Perceptrons & Descente de gradient", mastery: 0, status: "unstarted" }
    ],
    tdStatus: null,
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "poo",
    name: "Programmation orientée objet",
    code: "POO",
    coefficient: 1.5,
    regime: "DS",
    formats: ["COUR", "TD", "TP"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { attendance: null, tpEvaluations: null, quizzes: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "poo-1", name: "Encapsulation, Héritage & Polymorphisme", mastery: 0, status: "unstarted" },
      { id: "poo-2", name: "Gestion de la mémoire & Pointeurs/Références", mastery: 0, status: "unstarted" },
      { id: "poo-3", name: "Exceptions & RTTI (Run-Time Type Information)", mastery: 0, status: "unstarted" },
      { id: "poo-4", name: "Templates, STL & Collections avancées", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 6, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: { totalLabs: 6, completedLabs: 0 },
    nextSessionNote: ""
  },
  {
    id: "mta_db",
    name: "Certification MTA Database Fundamentals",
    code: "MTA",
    coefficient: 1.0,
    regime: "DS",
    formats: ["TD"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { practiceTests: null, attendance: null, tdWork: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "mta-1", name: "Core Database Concepts & RDBMS architecture", mastery: 0, status: "unstarted" },
      { id: "mta-2", name: "DDL & DML (CREATE, ALTER, INSERT, UPDATE, DELETE)", mastery: 0, status: "unstarted" },
      { id: "mta-3", name: "Indexes (Clustered vs Non-Clustered)", mastery: 0, status: "unstarted" },
      { id: "mta-4", name: "Database Security & Backups", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 5, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "ppp1",
    name: "PPP1",
    code: "PPP",
    coefficient: 1.0,
    regime: "DS",
    formats: ["TD"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { dossier: null, participation: null, attendance: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "ppp-1", name: "Bilan personnel & Cartographie des compétences", mastery: 0, status: "unstarted" },
      { id: "ppp-2", name: "Exploration des métiers de la Cybersécurité", mastery: 0, status: "unstarted" },
      { id: "ppp-3", name: "Stratégie de communication & Profil LinkedIn", mastery: 0, status: "unstarted" },
      { id: "ppp-4", name: "Rédaction CV technique percutant", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 4, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "prog_web1",
    name: "Programmation Web 1",
    code: "WEB",
    coefficient: 1.0,
    regime: "DS",
    formats: ["TP"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { labDeliverables: null, miniProject: null, attendance: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "web-1", name: "HTML5 sémantique & CSS3 Responsive/Grid/Flexbox", mastery: 0, status: "unstarted" },
      { id: "web-2", name: "JavaScript Moderne (ES6+, DOM Manipulation, Events)", mastery: 0, status: "unstarted" },
      { id: "web-3", name: "Asynchrone (Fetch, Promises, Async/Await)", mastery: 0, status: "unstarted" },
      { id: "web-4", name: "Sécurité Web de base (XSS, CSRF, CORS)", mastery: 0, status: "unstarted" }
    ],
    tdStatus: null,
    tpStatus: { totalLabs: 6, completedLabs: 0 },
    nextSessionNote: ""
  },
  {
    id: "theorie_graphes",
    name: "Théorie des graphes",
    code: "GRP",
    coefficient: 2.0, // High coefficient
    regime: "DS",
    formats: ["COUR", "TD"],
    confirmedGrades: {
      cc: null,
      ds1: null,
      ds2: null,
      ccBreakdown: { attendance: null, tdEvaluation: null, homework: null }
    },
    hypotheticalGrades: {
      cc: null,
      ds1: null,
      ds2: null
    },
    topics: [
      { id: "grp-1", name: "Vocabulaire, Degrés, Isomorphisme & Matrices", mastery: 0, status: "unstarted" },
      { id: "grp-2", name: "Parcours en largeur (BFS) & profondeur (DFS)", mastery: 0, status: "unstarted" },
      { id: "grp-3", name: "Plus court chemin: Dijkstra & Bellman-Ford", mastery: 0, status: "unstarted" },
      { id: "grp-4", name: "Arbres couvrants minimaux (Kruskal, Prim)", mastery: 0, status: "unstarted" },
      { id: "grp-5", name: "Flots maximaux & Algorithme de Ford-Fulkerson", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 6, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "bdd",
    name: "Base de données",
    code: "BDD",
    coefficient: 1.5,
    regime: "EXAM",
    formats: ["COUR", "TD"],
    confirmedGrades: {
      cc: null,
      exam: null,
      ccBreakdown: { attendance: null, tdCheckpoints: null, miniProject: null }
    },
    hypotheticalGrades: {
      cc: null,
      exam: null
    },
    topics: [
      { id: "bdd-1", name: "Modèle Relationnel & Algèbre Relationnelle", mastery: 0, status: "unstarted" },
      { id: "bdd-2", name: "Requêtes SQL complexes (JOIN, GROUP BY, HAVING, Sous-requêtes)", mastery: 0, status: "unstarted" },
      { id: "bdd-3", name: "Normalisation (1NF, 2NF, 3NF, BCNF)", mastery: 0, status: "unstarted" },
      { id: "bdd-4", name: "Transactions, Verrous & ACID", mastery: 0, status: "unstarted" },
      { id: "bdd-5", name: "Sécurité SQL & Injections (Blind / Error-based)", mastery: 0, status: "unstarted" }
    ],
    tdStatus: { totalSheets: 6, completedSheets: 0, currentSheetProgress: 0 },
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "statistique",
    name: "Statistique inférentielle",
    code: "STAT",
    coefficient: 1.0,
    regime: "EXAM",
    formats: ["COUR"],
    confirmedGrades: {
      cc: null,
      exam: null,
      ccBreakdown: { attendance: null, continuousTest: null, homework: null }
    },
    hypotheticalGrades: {
      cc: null,
      exam: null
    },
    topics: [
      { id: "stat-1", name: "Lois de probabilité usuelles (Normale, Student, Chi2)", mastery: 0, status: "unstarted" },
      { id: "stat-2", name: "Échantillonnage & Théorème Central Limite", mastery: 0, status: "unstarted" },
      { id: "stat-3", name: "Estimation ponctuelle & par intervalle de confiance", mastery: 0, status: "unstarted" },
      { id: "stat-4", name: "Tests d'hypothèses statistiques (H0/H1, p-value)", mastery: 0, status: "unstarted" }
    ],
    tdStatus: null,
    tpStatus: null,
    nextSessionNote: ""
  },
  {
    id: "economie_num",
    name: "Économie numérique",
    code: "ECO",
    coefficient: 1.0,
    regime: "EXAM",
    formats: ["COUR"],
    confirmedGrades: {
      cc: null,
      exam: null,
      ccBreakdown: { attendance: null, syntheticNote: null, participation: null }
    },
    hypotheticalGrades: {
      cc: null,
      exam: null
    },
    topics: [
      { id: "eco-1", name: "Modèles économiques de plateformes & Effets de réseau", mastery: 0, status: "unstarted" },
      { id: "eco-2", name: "Économie de l'attention & Monétisation des données", mastery: 0, status: "unstarted" },
      { id: "eco-3", name: "Monopoles numériques & Régulation (DMA / DSA)", mastery: 0, status: "unstarted" },
      { id: "eco-4", name: "Crypto-actifs & Économie décentralisée", mastery: 0, status: "unstarted" }
    ],
    tdStatus: null,
    tpStatus: null,
    nextSessionNote: ""
  }
];

export const INITIAL_TIMETABLE_SLOTS = [
  // Monday
  { id: "mon-1", day: "Monday", time: "08:00 - 09:30", subjectId: "ethique", format: "COUR", room: "Amphi B", teacher: "Prof. IT Law", status: "upcoming" },
  { id: "mon-2", day: "Monday", time: "09:40 - 11:10", subjectId: "conception_oo", format: "COUR", room: "Salle 204", teacher: "Prof. OO Design", status: "upcoming" },
  { id: "mon-3", day: "Monday", time: "11:20 - 12:50", subjectId: "ethique", format: "TD", room: "Salle 108", teacher: "Prof. IT Law", tdCompleted: false, status: "upcoming" },
  { id: "mon-4", day: "Monday", time: "13:15 - 14:45", subjectId: "digital_marketing", format: "COUR", room: "Amphi C", teacher: "Prof. Marketing", status: "upcoming" },
  { id: "mon-5", day: "Monday", time: "14:55 - 16:25", subjectId: "fondement_ia", format: "COUR", room: "Salle 302", teacher: "Prof. AI", status: "upcoming" },
  { id: "mon-6", day: "Monday", time: "16:35 - 18:05", subjectId: "poo", format: "TP", room: "Lab Info 3", teacher: "Prof. OOP", tpCompleted: false, status: "upcoming" },

  // Tuesday
  { id: "tue-1", day: "Tuesday", time: "08:00 - 09:30", subjectId: "mta_db", format: "TD", room: "Salle 112", teacher: "Prof. MTA", tdCompleted: false, status: "upcoming" },
  { id: "tue-2", day: "Tuesday", time: "09:40 - 11:10", subjectId: null, format: "FREE", note: "Cyber Focus / Assembly Revision", status: "free" },
  { id: "tue-3", day: "Tuesday", time: "11:20 - 12:50", subjectId: "ppp1", format: "TD", room: "Salle 215", teacher: "Prof. PPP", tdCompleted: false, status: "upcoming" },
  { id: "tue-4", day: "Tuesday", time: "13:15 - 14:45", subjectId: null, format: "FREE", note: "Personal Study / Lunch break extension", status: "free" },
  { id: "tue-5", day: "Tuesday", time: "14:55 - 16:25", subjectId: "prog_web1", format: "TP", room: "Lab Info 1", teacher: "Prof. Web", tpCompleted: false, status: "upcoming" },
  { id: "tue-6", day: "Tuesday", time: "16:35 - 18:05", subjectId: null, format: "FREE", note: "CTF Practice / Hack The Box", status: "free" },

  // Wednesday
  { id: "wed-1", day: "Wednesday", time: "08:00 - 09:30", subjectId: "theorie_graphes", format: "COUR", room: "Amphi A", teacher: "Prof. Graph Theory", status: "upcoming" },
  { id: "wed-2", day: "Wednesday", time: "09:40 - 11:10", subjectId: "bdd", format: "COUR", room: "Salle 201", teacher: "Prof. DB", status: "upcoming" },
  { id: "wed-3", day: "Wednesday", time: "11:20 - 12:50", subjectId: "bdd", format: "TD", room: "Salle 201", teacher: "Prof. DB", tdCompleted: false, status: "upcoming" },
  { id: "wed-4", day: "Wednesday", time: "13:15 - 14:45", subjectId: null, format: "FREE", note: "Cyber Club Workshop / Binary Exploitation", status: "free" },
  { id: "wed-5", day: "Wednesday", time: "14:55 - 16:25", subjectId: null, format: "FREE", note: "Graph Theory Exercises", status: "free" },
  { id: "wed-6", day: "Wednesday", time: "16:35 - 18:05", subjectId: null, format: "FREE", note: "Weekly Review & Rest", status: "free" },

  // Thursday
  { id: "thu-1", day: "Thursday", time: "08:00 - 09:30", subjectId: "statistique", format: "COUR", room: "Amphi B", teacher: "Prof. Stats", status: "upcoming" },
  { id: "thu-2", day: "Thursday", time: "09:40 - 11:10", subjectId: "poo", format: "COUR", room: "Salle 103", teacher: "Prof. OOP", status: "upcoming" },
  { id: "thu-3", day: "Thursday", time: "11:20 - 12:50", subjectId: "poo", format: "TD", room: "Salle 103", teacher: "Prof. OOP", tdCompleted: false, status: "upcoming" },
  { id: "thu-4", day: "Thursday", time: "13:15 - 14:45", subjectId: null, format: "FREE", note: "Focus Block / Deep Work", status: "free" },
  { id: "thu-5", day: "Thursday", time: "14:55 - 16:25", subjectId: "digital_marketing", format: "TD", room: "Salle 208", teacher: "Prof. Marketing", tdCompleted: false, status: "upcoming" },
  { id: "thu-6", day: "Thursday", time: "16:35 - 18:05", subjectId: null, format: "FREE", note: "GDB & pwntools scripting", status: "free" },

  // Friday
  { id: "fri-1", day: "Friday", time: "08:00 - 09:30", subjectId: null, format: "FREE", note: "Morning Focus & Review", status: "free" },
  { id: "fri-2", day: "Friday", time: "09:40 - 11:10", subjectId: "economie_num", format: "COUR", room: "Amphi C", teacher: "Prof. Economy", status: "upcoming" },
  { id: "fri-3", day: "Friday", time: "11:20 - 12:50", subjectId: null, format: "FREE", note: "Graph Theory Prep", status: "free" },
  { id: "fri-4", day: "Friday", time: "13:15 - 14:45", subjectId: "theorie_graphes", format: "TD", room: "Salle 104", teacher: "Prof. Graph Theory", tdCompleted: false, status: "upcoming" },
  { id: "fri-5", day: "Friday", time: "14:55 - 16:25", subjectId: "fondement_ia", format: "COUR", room: "Amphi B", teacher: "Prof. AI", status: "upcoming" },
  { id: "fri-6", day: "Friday", time: "16:35 - 18:05", subjectId: null, format: "FREE", note: "Weekend Planning / CTF Registration", status: "free" },

  // Saturday
  { id: "sat-1", day: "Saturday", time: "08:00 - 09:30", subjectId: "prog_web1", format: "TP", room: "Lab Info 2", teacher: "Prof. Web", tpCompleted: false, status: "upcoming" },
  { id: "sat-2", day: "Saturday", time: "09:40 - 11:10", subjectId: "conception_oo", format: "TD", room: "Salle 210", teacher: "Prof. OO Design", tdCompleted: false, status: "upcoming" },
  { id: "sat-3", day: "Saturday", time: "11:20 - 12:50", subjectId: null, format: "FREE", note: "Weekend Sprint Start", status: "free" },
  { id: "sat-4", day: "Saturday", time: "13:15 - 14:45", subjectId: null, format: "FREE", note: "Cyber Lab", status: "free" },
  { id: "sat-5", day: "Saturday", time: "14:55 - 16:25", subjectId: null, format: "FREE", note: "Personal Projects", status: "free" },
  { id: "sat-6", day: "Saturday", time: "16:35 - 18:05", subjectId: null, format: "FREE", note: "Open Time", status: "free" }
];

export const INITIAL_CYBER_SKILLS = [
  {
    id: "prog",
    title: "Programming Foundations",
    icon: "code",
    progress: 0,
    children: [
      { id: "prog-c", title: "C Language (Pointers, Memory, Syscalls)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "prog-py", title: "Python (pwntools, Scapy, Socket, Scripting)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "prog-asm", title: "Assembly x86 & x86_64 (Registers, Stack, Calls)", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "os",
    title: "Operating Systems & Internals",
    icon: "cpu",
    progress: 0,
    children: [
      { id: "os-linux", title: "Linux SysAdmin, ELF Format & Virtual Memory", mastery: 0, status: "unstarted", xp: 0 },
      { id: "os-win", title: "Windows Architecture, PE Headers & Win32 API", mastery: 0, status: "unstarted", xp: 0 },
      { id: "os-internals", title: "Kernel vs User Mode, Syscalls & Page Tables", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "net",
    title: "Networking & Protocols",
    icon: "network",
    progress: 0,
    children: [
      { id: "net-tcp", title: "TCP/IP Stack, Handshakes & Subnetting", mastery: 0, status: "unstarted", xp: 0 },
      { id: "net-wireshark", title: "Traffic Analysis with Wireshark & tcpdump", mastery: 0, status: "unstarted", xp: 0 },
      { id: "net-attacks", title: "ARP Spoofing, DNS Hijacking & SYN Floods", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "rev",
    title: "Reverse Engineering",
    icon: "search",
    progress: 0,
    children: [
      { id: "rev-gdb", title: "GDB + Peda/GEF/pwndbg Dynamic Debugging", mastery: 0, status: "unstarted", xp: 0 },
      { id: "rev-ghidra", title: "Ghidra Decompiler & Static Binary Analysis", mastery: 0, status: "unstarted", xp: 0 },
      { id: "rev-controlflow", title: "Control Flow Graph & Patching Binaries", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "pwn",
    title: "Binary Exploitation ⭐ (Specialization)",
    icon: "zap",
    isSpecialization: true,
    progress: 0,
    children: [
      { id: "pwn-stack", title: "Stack Buffer Overflow (EIP/RIP Control)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-shellcode", title: "Shellcraft & Eliminating Bad Characters", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-rop", title: "Return-Oriented Programming (ROP Chains)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-fmt", title: "Format String Attacks (Arbitrary Read/Write)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-mitigations", title: "Defenses: NX, ASLR, PIE, Stack Canaries, RELRO", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-ret2libc", title: "Bypasses: ret2libc, ret2plt, Canary Leaks", mastery: 0, status: "unstarted", xp: 0 },
      { id: "pwn-heap", title: "Heap Exploitation (UAF, Fastbins, House of Force)", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "websec",
    title: "Web Security",
    icon: "globe",
    progress: 0,
    children: [
      { id: "web-sqli", title: "SQL Injections (Union-based, Blind, Error)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "web-xss", title: "Cross-Site Scripting (Reflected, Stored, DOM)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "web-auth", title: "Broken Authentication & IDOR Flaws", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "crypto",
    title: "Applied Cryptography",
    icon: "key",
    progress: 0,
    children: [
      { id: "crypto-classical", title: "Classical Ciphers & Frequency Analysis", mastery: 0, status: "unstarted", xp: 0 },
      { id: "crypto-rsa", title: "RSA Mathematical Attacks (Wiener, Small e, Coppersmith)", mastery: 0, status: "unstarted", xp: 0 },
      { id: "crypto-sym", title: "AES Modes of Operation (ECB, CBC padding oracle)", mastery: 0, status: "unstarted", xp: 0 }
    ]
  },
  {
    id: "ctf-branch",
    title: "CTF Competition Tactics",
    icon: "flag",
    progress: 0,
    children: [
      { id: "ctf-recon", title: "Fast Reconnaissance & Vulnerability Identification", mastery: 0, status: "unstarted", xp: 0 },
      { id: "ctf-pwnops", title: "PWN Exploitation Under Time Pressure", mastery: 0, status: "unstarted", xp: 0 },
      { id: "ctf-writeups", title: "High-Quality Technical Writeup Authoring", mastery: 0, status: "unstarted", xp: 0 }
    ]
  }
];

export const INITIAL_CTFS = [];

export const INITIAL_NOTES = [];

export const INITIAL_SNIPPETS = [];

export const INITIAL_GOALS = {
  daily: [
    { id: "g-d-1", title: "Complete Théorie des graphes TD Sheet", xp: 75, completed: false, category: "Academic" },
    { id: "g-d-2", title: "Study x86_64 ROP Chain with pwntools (30m)", xp: 60, completed: false, category: "Cyber" },
    { id: "g-d-3", title: "Review BDD Normalization 3NF notes", xp: 50, completed: false, category: "Academic" }
  ],
  weekly: [
    { id: "g-w-1", title: "Solve 1 Medium Binary Exploitation CTF on HTB", xp: 200, completed: false, category: "Cyber" },
    { id: "g-w-2", title: "Complete all weekly assignments and review high-weight modules", xp: 250, completed: false, category: "Academic" },
    { id: "g-w-3", title: "Complete 4 deep study sessions using the Focus Timer", xp: 150, completed: false, category: "Productivity" },
    { id: "g-w-4", title: "Publish 1 detailed CTF writeup in the Workspace", xp: 180, completed: false, category: "Career" }
  ],
  semester: [
    { id: "g-s-1", title: "Complete semester curriculum with strong cumulative average across all 12 modules", xp: 1000, completed: false, category: "Academic" },
    { id: "g-s-2", title: "Attain Cyber Level 20 & Root 10 Pwn Machines", xp: 800, completed: false, category: "Cyber" },
    { id: "g-s-3", title: "Ace MTA Database Fundamentals Certification with > 850 score", xp: 600, completed: false, category: "Academic" },
    { id: "g-s-4", title: "Build fully documented GitHub CTF Writeups Repository", xp: 500, completed: false, category: "Career" }
  ],
  longTerm: [
    { id: "g-lt-1", title: "Graduate with academic distinction in Computer Science & Cybersecurity", category: "Academic" },
    { id: "g-lt-2", title: "Become a Top-tier Binary Exploitation / Reverse Engineering Specialist", category: "Cyber" },
    { id: "g-lt-3", title: "Compete in International CTFs (DEF CON, Google CTF, CyberClub lead)", category: "Cyber" },
    { id: "g-lt-4", title: "Secure a premier offensive security / exploit development role immediately upon graduation", category: "Career" }
  ]
};

export const INITIAL_CAREER_DATA = {
  linkedIn: {
    readiness: 0,
    checklist: [
      { id: "li-1", text: "Professional Headline with Cyber + CS Student keywords", done: false },
      { id: "li-2", text: "About summary highlighting low-level systems & offensive security focus", done: false },
      { id: "li-3", text: "Featured Section linking top CTF writeups and GitHub code", done: false },
      { id: "li-4", text: "Skills section filled with C, Python, x86 Assembly, GDB, Reverse Engineering", done: false },
      { id: "li-5", text: "Licenses & Certifications added (MTA DB, upcoming OSCP / eJPT)", done: false },
      { id: "li-6", text: "Active engagement with Cybersecurity community & Club posts", done: false }
    ]
  },
  cv: {
    readiness: 0,
    checklist: [
      { id: "cv-1", text: "Clean LaTeX / modern markdown technical CV template", done: false },
      { id: "cv-2", text: "Academic background (University year, 12 modules, top average)", done: false },
      { id: "cv-3", text: "Technical Skills Matrix (Low-Level Systems, Pwn, Tooling)", done: false },
      { id: "cv-4", text: "CTF Achievements & Box completions metrics highlighted", done: false },
      { id: "cv-5", text: "Cyber Club leadership / workshop organizer roles listed", done: false },
      { id: "cv-6", text: "Projects section with verified GitHub repositories", done: false }
    ]
  }
};

export const AUDIO_STREAMS = [
  {
    id: "lofi-girl",
    title: "Lofi Girl — Beats to relax/study to",
    tag: "Chill / Focus",
    youtubeId: "jfKfPfyJRdk"
  },
  {
    id: "synthwave",
    title: "Synthwave / Cyberpunk Radio 24/7",
    tag: "Coding / Hacking",
    youtubeId: "4xDzrJKXOOY"
  },
  {
    id: "dark-ambient",
    title: "Deep Cyber Ambient & Space Drones",
    tag: "Deep Flow",
    youtubeId: "S_MOd40tx54"
  },
  {
    id: "coffee-shop",
    title: "Cozy Coding Coffee Shop Vibes",
    tag: "Calm",
    youtubeId: "lP26UCnoZGo"
  }
];

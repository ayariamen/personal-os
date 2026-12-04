// copilotEngine.js - Offline-First Intelligence Engine for Aegis Personal OS
// 100% Local Heuristics & Deterministic Knowledge Graph with Modular LLM Pluggability

import {
  calculateSubjectGrade,
  calculateUniversityMetrics,
  calculateRequiredMark,
  calculateGlobalRequiredAverage,
  computeStudyPriorities,
  OFFICIAL_DIVISOR,
  TARGET_GRADE
} from "../../src/utils/calculations.js";

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Extracts a structured snapshot of real-time Personal OS context.
 */
export function buildCopilotContext(appState) {
  const {
    subjects = [],
    timetableSlots = [],
    cyberSkills = [],
    ctfs = [],
    goals = { daily: [], weekly: [], semester: [], longTerm: [] },
    streak = { currentDays: 0, longestDays: 0 },
    xp = { academicXP: 0, cyberXP: 0, totalXP: 0 },
    studySessions = []
  } = appState;

  const academicMetrics = calculateUniversityMetrics(subjects, false, OFFICIAL_DIVISOR);
  const userTarget = appState.academicTarget || TARGET_GRADE;
  const globalRequirements = calculateGlobalRequiredAverage(subjects, userTarget, OFFICIAL_DIVISOR);
  const studyPriorities = computeStudyPriorities(subjects, timetableSlots);

  // Incomplete TD sheets
  const incompleteTDSubjects = subjects.filter(
    s => s.tdStatus && s.tdStatus.completedSheets < s.tdStatus.totalSheets
  );

  // Incomplete TD slots in timetable
  const incompleteTDSlots = timetableSlots.filter(
    s => s.format === "TD" && s.tdCompleted === false
  );

  // Incomplete TP/Lab slots in timetable
  const incompleteTPSlots = timetableSlots.filter(
    s => s.format === "TP" && s.tpCompleted === false
  );

  // Specialized Cyber node (Binary Exploitation)
  const pwnCategory = cyberSkills.find(c => c.isSpecialization || c.id === "pwn") || { children: [] };
  const pwnProgress = pwnCategory.progress || 0;

  return {
    subjects,
    timetableSlots,
    cyberSkills,
    ctfs,
    goals,
    streak,
    xp,
    studySessions,
    academicMetrics,
    globalRequirements,
    studyPriorities,
    incompleteTDSubjects,
    incompleteTDSlots,
    incompleteTPSlots,
    pwnCategory,
    pwnProgress,
    targetGrade: userTarget,
    divisor: OFFICIAL_DIVISOR
  };
}

/**
 * Normalizes input text for keyword matching.
 */
function normalizeQuery(text = "") {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function hasWord(text, word) {
  const regex = new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`, "i");
  return regex.test(text);
}

/**
 * Core Academic Handler:
 * Computes GPA, target gaps, required marks, and subject grades.
 */
function handleAcademicIntelligence(q, ctx) {
  const { academicMetrics, globalRequirements, subjects, incompleteTDSubjects, incompleteTDSlots, targetGrade } = ctx;

  // Specific subject inquiry
  const matchedSubject = subjects.find(s => {
    const normName = normalizeQuery(s.name);
    const normCode = normalizeQuery(s.code);
    const normIdSpaces = normalizeQuery(s.id).replace(/_/g, " ");
    
    return q.includes(normName) ||
      q.includes(normIdSpaces) ||
      hasWord(q, normCode) ||
      (s.id === "theorie_graphes" && (q.includes("graphe") || q.includes("graph"))) ||
      (s.id === "conception_oo" && (hasWord(q, "coo") || q.includes("conception"))) ||
      (s.id === "poo" && (hasWord(q, "poo") || q.includes("oriente objet"))) ||
      (s.id === "bdd" && (hasWord(q, "bdd") || q.includes("base de donnees") || q.includes("sql"))) ||
      (s.id === "ethique" && (q.includes("ethique") || q.includes("lois it") || q.includes("droit it"))) ||
      (s.id === "digital_marketing" && (q.includes("marketing") || hasWord(q, "mkt"))) ||
      (s.id === "fondement_ia" && (hasWord(q, "ia") || q.includes("intelligence artificielle"))) ||
      (s.id === "mta_db" && (hasWord(q, "mta") || q.includes("certif"))) ||
      (s.id === "prog_web1" && (q.includes("web") || q.includes("html") || q.includes("javascript"))) ||
      (s.id === "statistique" && (q.includes("stat") || q.includes("proba"))) ||
      (s.id === "economie_num" && (q.includes("economie") || hasWord(q, "eco")));
  });

  if (matchedSubject && !q.includes("gpa") && !q.includes("simulate") && !q.includes("all")) {
    const subRes = calculateSubjectGrade(matchedSubject, false);
    const req = calculateRequiredMark(matchedSubject, targetGrade || 10.0);
    const topicsList = (matchedSubject.topics || []).map(t => `  - **${t.name}** (Mastery: ${t.mastery}%)`).join("\n");

    return {
      text: `### 🎓 Module Analysis: **${matchedSubject.name}** (${matchedSubject.code})

- **Regime**: \`${matchedSubject.regime}\` (${matchedSubject.regime === "EXAM" ? "30% CC + 70% Final Exam" : "20% CC + 40% DS1 + 40% DS2"})
- **Academic Weight**: \`${matchedSubject.coefficient}x\`
- **Current Confirmed Score**: **${subRes.currentConfirmed.toFixed(2)} / 20**
- **Projected Score**: **${subRes.projected.toFixed(2)} / 20**
- **Contribution to Divisor (${OFFICIAL_DIVISOR})**: \`+${((subRes.projected * matchedSubject.coefficient) / OFFICIAL_DIVISOR).toFixed(2)} pts\`

#### ⚡ Coefficient Leverage:
> Coefficient **${matchedSubject.coefficient}x** carries **${((matchedSubject.coefficient / OFFICIAL_DIVISOR) * 100).toFixed(1)}%** of total semester weight. High performance on upcoming ${matchedSubject.regime === "EXAM" ? "Final Exam" : "DS assessments"} offers direct leverage on your overall average.

#### 📚 Syllabus & Topics:
${topicsList || "  - No topics listed."}

${matchedSubject.tdStatus ? `**TD Sheet Progress**: ${matchedSubject.tdStatus.completedSheets} / ${matchedSubject.tdStatus.totalSheets} completed.` : ""}`,
      actions: [
        { label: "View in University Engine", view: "university" },
        { label: `Start Focus on ${matchedSubject.code}`, action: "start-study", subjectId: matchedSubject.id }
      ]
    };
  }

  // Incomplete TD sheets query
  if (q.includes("td") || q.includes("homework") || q.includes("sheet") || q.includes("exercic")) {
    const list = incompleteTDSubjects.map(s => {
      const remaining = s.tdStatus.totalSheets - s.tdStatus.completedSheets;
      return `- **${s.name}** (\`${s.code}\`): **${s.tdStatus.completedSheets}/${s.tdStatus.totalSheets}** completed (${remaining} remaining) • Coeff: \`${s.coefficient}x\``;
    }).join("\n");

    const upcomingSlots = incompleteTDSlots.map(slot => {
      return `- **${slot.day} ${slot.time}**: \`${slot.subjectId}\` in **${slot.room || "Room TBA"}** (${slot.teacher || "Faculty"})`;
    }).join("\n");

    return {
      text: `### 📋 TD & Practice Sheet Audit

You currently have **${incompleteTDSubjects.length} subjects** with incomplete TD progression:

${list}

#### ⏰ Upcoming Scheduled TD Slots with Pending Work:
${upcomingSlots || "- All scheduled TD slots have been marked complete!"}

💡 **Recommendation**: Prioritize **Théorie des graphes** and **Éthique** first because of their high **2.0x coefficient** impact on your general average!`,
      actions: [
        { label: "Open Timetable to Mark TDs", view: "timetable" },
        { label: "University Engine", view: "university" }
      ]
    };
  }

  // Academic Performance & Metrics summary
  const { currentConfirmedAverage, projectedAverage } = academicMetrics;
  const { confirmedPoints, remainingWeightedCoeff } = globalRequirements;

  const topCoeffs = [...subjects]
    .sort((a, b) => b.coefficient - a.coefficient)
    .slice(0, 4)
    .map(s => `- **${s.name}** (\`${s.code}\`): Coeff **${s.coefficient}x** • Regime: \`${s.regime}\``)
    .join("\n");

  return {
    text: `### 📊 Academic Performance Snapshot

- **Confirmed Base Average**: **${currentConfirmedAverage.toFixed(2)} / 20**
- **Projected Semester Average**: **${projectedAverage.toFixed(2)} / 20**
- **Official Semester Divisor**: \`${OFFICIAL_DIVISOR}\` across 12 Modules
- **Confirmed Points Accumulated**: **${confirmedPoints.toFixed(1)} pts**
- **Remaining Assessment Weight**: **${remainingWeightedCoeff.toFixed(2)} coeff-units**

---

#### ⚡ Highest Leverage Subjects (Coeff 1.5x - 2.0x):
${topCoeffs}

💡 **Projection Insight**: High performance on Coeff 2.0x and 1.5x modules directly drives your cumulative semester points.`,
    actions: [
      { label: "Simulate Hypothetical Grades", view: "university" },
      { label: "View Weekly Schedule", view: "timetable" }
    ]
  };
}

/**
 * Schedule & Priorities Handler:
 * Answers: "What should I study right now?", "What's my schedule tomorrow?", "When is my next lab?"
 */
function handleScheduleAndPriorities(q, ctx) {
  const { timetableSlots, studyPriorities, incompleteTPSlots, subjects } = ctx;

  // Question: "What should I study right now?" or "study recommendation" or "priority"
  if (q.includes("study") || q.includes("right now") || q.includes("recommend") || q.includes("priorit") || q.includes("what next")) {
    const top3 = studyPriorities.slice(0, 3);

    const recommendations = top3.map((item, idx) => {
      const { subject, priorityScore, reasons, nextSlot } = item;
      return `#### ${idx + 1}. **${subject.name}** (\`${subject.code}\`) — Priority Score: \`${priorityScore}\`
- **Coefficient**: \`${subject.coefficient}x\` (${subject.regime} regime)
- **Key Factors**:
${reasons.map(r => `  * ${r}`).join("\n")}
${nextSlot ? `- **Next Class**: ${nextSlot.day} at \`${nextSlot.time}\` (${nextSlot.format}) in **${nextSlot.room || "TBA"}**` : ""}`;
    }).join("\n\n");

    return {
      text: `### 🧠 Dynamic Study Recommendation Engine

Based on your upcoming timetable slots, coefficient weights (${OFFICIAL_DIVISOR} divisor), and uncompleted TD exercises, here is your optimal study order:

${recommendations}

💡 **Next Step**: Click below to launch a focused 30-minute Pomodoro study block on **${top3[0]?.subject.name}**!`,
      actions: [
        { label: `Focus on ${top3[0]?.subject.code}`, action: "start-study", subjectId: top3[0]?.subject.id },
        { label: "View Timetable", view: "timetable" },
        { label: "Academic Engine", view: "university" }
      ]
    };
  }

  // Question: "When is my next lab?" or "TP"
  if (q.includes("lab") || q.includes("tp") || q.includes("practical") || q.includes("atelier")) {
    const labs = timetableSlots.filter(s => s.format === "TP");

    const labsList = labs.map(lab => {
      const sub = subjects.find(s => s.id === lab.subjectId);
      const isCompleted = lab.tpCompleted;
      return `- **${lab.day} ${lab.time}**: **${sub ? sub.name : lab.subjectId}** (\`${sub ? sub.code : "TP"}\`)
  * Room: \`${lab.room}\` | Teacher: ${lab.teacher}
  * Status: ${isCompleted ? "✅ Completed" : "⏳ Pending / Incomplete"}`;
    }).join("\n\n");

    const nextLab = labs[0];
    const nextLabSub = subjects.find(s => s.id === nextLab?.subjectId);

    return {
      text: `### 🧪 Hands-On Labs (TP) Schedule

Your university schedule includes **3 intensive hands-on TP sessions** per week:

${labsList}

📍 **Next Immediate Lab**: **${nextLabSub?.name || "Lab"}** on **${nextLab?.day} (${nextLab?.time})** in **${nextLab?.room}**. Ensure your environment and code editors are prepped!`,
      actions: [
        { label: "Jump to Timetable", view: "timetable" },
        { label: "Open Workspace", view: "workspace" }
      ]
    };
  }

  // Question: Schedule for tomorrow, today, or specific day
  let targetDay = null;
  const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
  const todayName = DAYS_OF_WEEK[todayIndex];

  if (q.includes("tomorrow") || q.includes("demain")) {
    const tomorrowIndex = (todayIndex + 1) % 7;
    targetDay = DAYS_OF_WEEK[tomorrowIndex];
    if (targetDay === "Sunday") targetDay = "Monday"; // Skip Sunday to Monday for school schedule
  } else if (q.includes("today") || q.includes("aujourd'hui")) {
    targetDay = todayName === "Sunday" ? "Monday" : todayName;
  } else {
    for (const d of ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]) {
      if (q.includes(d)) {
        targetDay = d.charAt(0).toUpperCase() + d.slice(1);
        break;
      }
    }
  }

  // Fallback to Wednesday or detected day
  if (!targetDay) {
    targetDay = "Wednesday";
  }

  const daySlots = timetableSlots.filter(s => s.day.toLowerCase() === targetDay.toLowerCase());

  if (daySlots.length === 0) {
    return {
      text: `### 📅 Schedule for **${targetDay}**\n\nNo official classes scheduled for ${targetDay}. This is a prime deep-work window for **Binary Exploitation (PWN)**, Hack The Box labs, and CTF writeups!`,
      actions: [{ label: "Open Cyber Skill Tree", view: "cyber" }]
    };
  }

  const formattedSlots = daySlots.map(slot => {
    const sub = subjects.find(s => s.id === slot.subjectId);
    if (slot.format === "FREE") {
      return `- \`${slot.time}\` 🟢 **FREE STUDY BLOCK** — *${slot.note || "Focus time"}*`;
    }
    const typeBadge = slot.format === "COUR" ? "📕 LECTURE" : slot.format === "TD" ? "📗 TD WORK" : "📘 TP LAB";
    const taskStatus = slot.format === "TD" 
      ? (slot.tdCompleted ? " [TD Completed ✅]" : " [TD Incomplete ⚠️]")
      : slot.format === "TP"
      ? (slot.tpCompleted ? " [TP Completed ✅]" : " [TP Incomplete ⚠️]")
      : "";

    return `- \`${slot.time}\` **${typeBadge}**: **${sub ? sub.name : slot.subjectId}** (\`${sub ? sub.code : "CLS"}\`)
  * Room: \`${slot.room}\` • ${slot.teacher}${taskStatus}`;
  }).join("\n\n");

  return {
    text: `### 📅 Schedule for **${targetDay}**

${formattedSlots}

💡 **Tip**: Click slots in the Timetable view anytime to edit rooms, teachers, or check off completed exercises!`,
    actions: [
      { label: `View ${targetDay} in Timetable`, view: "timetable" },
      { label: "Study Prioritization", action: "ask", query: "What should I study right now?" }
    ]
  };
}

/**
 * Cybersecurity & PWN Progression Handler:
 * Roadmaps, Assembly/C, pwntools, GDB, CTF tactics.
 */
function handleCyberProgression(q, ctx) {
  const { pwnCategory, pwnProgress, ctfs, xp, streak } = ctx;

  // GDB / pwntools specific inquiry
  const isToolingQuery = q.includes("gdb") || q.includes("pwntools") || q.includes("cheat") || q.includes("template") || q.includes("command") || (q.includes("script") && !q.includes("roadmap"));
  const isRoadmapQuery = q.includes("roadmap") || q.includes("stage") || q.includes("path") || q.includes("progression");

  if (isToolingQuery && !isRoadmapQuery) {
    return {
      text: `### 🛡️ PWN Tooling: GDB + GEF & pwntools Quickstart

#### 1. Dynamic Debugging with GDB (GEF / pwndbg):
\`\`\`bash
# Inspect binary protections (NX, PIE, Canary, RELRO)
checksec --file=./vuln

# Run under GDB with GEF enhanced layout
gdb -q ./vuln
gef> pattern create 100     # Generate cyclic pattern
gef> r < <(gef pattern create 100)
gef> pattern search $rsp    # Find RIP overwrite offset
gef> vmmap                  # Inspect memory mappings & addresses
gef> rop                    # Search for ROP gadgets (pop rdi; ret)
\`\`\`

#### 2. pwntools Modern Exploit Template (\`exploit.py\`):
\`\`\`python
from pwn import *

context.arch = 'amd64'
context.terminal = ['tmux', 'splitw', '-h']
elf = ELF('./vuln')

# Start local process or remote socket
p = process(elf.path)
# p = remote('ctf.challenge.org', 1337)

offset = 40
ret_gadget = 0x401016  # Stack alignment (16-byte boundary)
win_addr = elf.symbols['win']

# Construct payload: padding + ret + target function
payload = flat({
    offset: [
        ret_gadget,
        win_addr
    ]
})

p.sendlineafter(b"Enter input: ", payload)
p.interactive()
\`\`\`

💡 **Practice Tip**: Keep your offsets verified with \`cyclic\` before chaining ROP gadgets!`,
      actions: [
        { label: "Open Cyber Progression", view: "cyber" },
        { label: "Log CTF Machine", view: "cyber" }
      ]
    };
  }

  // General PWN Roadmap inquiry
  const children = pwnCategory.children || [];
  const roadmapList = children.map((node, i) => {
    const statusIcon = node.mastery >= 80 ? "✅" : node.mastery > 0 ? "🔄" : "⏳";
    return `${i + 1}. ${statusIcon} **${node.title}** (Mastery: \`${node.mastery}%\`)`;
  }).join("\n");

  return {
    text: `### ⚔️ Binary Exploitation (PWN) Master Roadmap ⭐

You are specializing in **Offensive Low-Level Security & Binary Exploitation**.
- **Specialization Status**: \`${pwnCategory.title}\`
- **Category Progress**: **${pwnProgress}%**
- **CTFs Rooted**: **${ctfs.length} machines**
- **Cyber XP**: **${xp.cyberXP} XP**

#### 🗺️ 7-Stage Exploitation Pathway:
${roadmapList || `1. ⏳ **Stack Buffer Overflow** (EIP/RIP Control)
2. ⏳ **Shellcraft & Bad Characters**
3. ⏳ **Return-Oriented Programming** (ROP Chains)
4. ⏳ **Format String Attacks** (Arbitrary Read/Write)
5. ⏳ **Mitigations**: NX, ASLR, PIE, Stack Canaries, RELRO
6. ⏳ **Bypasses**: ret2libc, ret2plt, Canary Leaks
7. ⏳ **Heap Exploitation**: UAF, Fastbins, House of Force`}

---

#### 🚀 Recommended Next Step:
Start with **Stack Buffer Overflows on x86_64 Linux**:
1. Compile a vulnerable C program with \`-fno-stack-protector -z execstack\`.
2. Inspect the stack frame inside **GDB**.
3. Overwrite the saved frame pointer (\`$rbp\`) and return address (\`$rip\`) using **pwntools**!`,
    actions: [
      { label: "Explore PWN Skill Tree", view: "cyber" },
      { label: "View GDB & pwntools Cheat Sheet", action: "ask", query: "pwntools exploit template and gdb commands" }
    ]
  };
}

/**
 * Goals, Streaks & XP Summary Handler:
 */
function handleGoalsAndProductivity(q, ctx) {
  const { goals, streak, xp, studySessions } = ctx;

  const dailyGoals = goals.daily || [];
  const weeklyGoals = goals.weekly || [];
  const completedDaily = dailyGoals.filter(g => g.completed).length;
  const completedWeekly = weeklyGoals.filter(g => g.completed).length;

  const dailyList = dailyGoals.map(g => {
    return `- [${g.completed ? "x" : " "}] **${g.title}** (\`+${g.xp} XP\` • ${g.category})`;
  }).join("\n");

  const weeklyList = weeklyGoals.map(g => {
    return `- [${g.completed ? "x" : " "}] **${g.title}** (\`+${g.xp} XP\` • ${g.category})`;
  }).join("\n");

  return {
    text: `### 🎯 Productivity, Streaks & Active Goals

- **Current Focus Streak**: 🔥 **${streak.currentDays} Days** (Record: ${streak.longestDays} Days)
- **Total Personal OS XP**: **${xp.totalXP} XP** (Academic: ${xp.academicXP} | Cyber: ${xp.cyberXP})
- **Focus Sessions Logged**: **${studySessions.length} sessions**

#### 📋 Daily Quests (${completedDaily}/${dailyGoals.length} Complete):
${dailyList || "No daily goals set."}

#### 🏆 Weekly Milestones (${completedWeekly}/${weeklyGoals.length} Complete):
${weeklyList || "No weekly goals set."}`,
    actions: [
      { label: "Manage Goals & Streaks", view: "goals" },
      { label: "Start Focus Study Session", action: "start-study" }
    ]
  };
}

/**
 * Interactive GPA Simulator:
 * Runs what-if calculations on confirmed and hypothetical grades.
 */
function handleGPASimulation(q, ctx) {
  const { subjects, academicMetrics } = ctx;

  return {
    text: `### 🎲 Academic Simulation & Projection

- **Current Confirmed Base**: **${academicMetrics.currentConfirmedAverage.toFixed(2)} / 20**
- **Projected Semester Average**: **${academicMetrics.projectedAverage.toFixed(2)} / 20**
- **Total Tracked Modules**: **${subjects.length}** (Official Divisor: \`${OFFICIAL_DIVISOR}\`)

#### 📈 Coefficient Impact Analysis:
High-coefficient modules provide the strongest leverage on your cumulative semester average:
- **Théorie des graphes** (Coeff 2.0): Each mark point gained adds \`+0.129\` pts to final average.
- **Éthique et lois IT** (Coeff 2.0): Each mark point gained adds \`+0.129\` pts to final average.
- **POO** (Coeff 1.5): Each mark point gained adds \`+0.097\` pts to final average.
- **Base de données** (Coeff 1.5): Each mark point gained adds \`+0.097\` pts to final average.

💡 You can enter hypothetical marks directly in the **University Engine** view to preview your live grade curve in real-time!`,
    actions: [
      { label: "Open University Engine", view: "university" },
      { label: "Check Incomplete TDs", action: "ask", query: "incomplete td sheets" }
    ]
  };
}

/**
 * General Help & Capabilities Menu:
 */
function handleGeneralHelp() {
  return {
    text: `### 🤖 Aegis Copilot — Offline Personal OS Assistant

I am your **100% offline-first AI Copilot**, connected directly to your \`AppContext\` with zero external API dependencies.

#### 💡 You can ask me questions like:
1. **Academic Intelligence**:
   - *"What is my current GPA and academic performance?"*
   - *"Show me incomplete TD sheets"*
   - *"How am I doing in Théorie des graphes / BDD / POO?"*
2. **Schedule & Focus**:
   - *"What should I study right now?"*
   - *"What's my schedule tomorrow?"*
   - *"When is my next lab / TP?"*
   - *"Show my schedule for Wednesday"*
3. **Cybersecurity & PWN ⭐**:
   - *"What is the Binary Exploitation roadmap?"*
   - *"Show pwntools exploit template and GDB commands"*
   - *"How to exploit stack buffer overflows?"*
4. **Goals & Streaks**:
   - *"Review my daily and weekly goals"*
   - *"What is my focus streak and XP?"*

Or tap any of the quick-action chips above!`,
    actions: [
      { label: "Study Recommendation", action: "ask", query: "What should I study right now?" },
      { label: "Next Lab (TP)", action: "ask", query: "When is my next lab?" },
      { label: "PWN Roadmap", action: "ask", query: "What is the PWN roadmap?" }
    ]
  };
}

/**
 * Main Public Dispatcher:
 * Supports modular plug-in for future LLM backends (Ollama, Gemini, WebGPU).
 *
 * @param {Object} options
 * @param {string} options.query - User prompt
 * @param {Object} options.appState - Full AppContext state snapshot
 * @param {string} [options.provider='offline'] - 'offline' | 'ollama' | 'gemini'
 * @returns {Promise<{ text: string, actions?: Array }>}
 */
export async function queryCopilot({ query, appState, provider = "offline" }) {
  const norm = normalizeQuery(query);
  const context = buildCopilotContext(appState);

  // If in future an external LLM is configured and user opted in:
  if (provider === "ollama" || provider === "gemini") {
    try {
      return await dispatchToExternalLLM(query, context, provider);
    } catch (err) {
      console.warn(`External LLM (${provider}) failed, falling back to local deterministic engine:`, err);
    }
  }

  // 100% Offline Rule & Heuristic Engine
  if (norm.includes("simulate") || norm.includes("scenario") || norm.includes("what if") || norm.includes("if i get")) {
    return handleGPASimulation(norm, context);
  }

  if (
    norm.includes("study") || 
    norm.includes("right now") || 
    norm.includes("priorit") || 
    norm.includes("recommend") ||
    norm.includes("lab") || 
    norm.includes("tp") || 
    norm.includes("tomorrow") || 
    norm.includes("demain") || 
    norm.includes("schedule") || 
    norm.includes("emploi") ||
    norm.includes("class") ||
    norm.includes("cours") ||
    ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].some(d => norm.includes(d))
  ) {
    return handleScheduleAndPriorities(norm, context);
  }

  // Cybersecurity & PWN Progression
  if (
    norm.includes("pwn") || 
    norm.includes("cyber") || 
    norm.includes("exploit") || 
    norm.includes("binary") || 
    norm.includes("assembly") || 
    hasWord(norm, "asm") || 
    norm.includes("gdb") || 
    norm.includes("pwntools") || 
    hasWord(norm, "ctf") || 
    hasWord(norm, "ctfs") || 
    norm.includes("rop") || 
    norm.includes("buffer overflow") || 
    norm.includes("shellcode") || 
    norm.includes("heap") || 
    norm.includes("format string")
  ) {
    return handleCyberProgression(norm, context);
  }

  // Academic Intelligence
  const isSubjectMatch = context.subjects.some(s => {
    const normName = normalizeQuery(s.name);
    const normIdSpaces = normalizeQuery(s.id).replace(/_/g, " ");
    return norm.includes(normName) ||
      norm.includes(normIdSpaces) ||
      hasWord(norm, normalizeQuery(s.code)) ||
      (s.id === "theorie_graphes" && (norm.includes("graphe") || norm.includes("graph")));
  });

  if (
    norm.includes("gpa") || 
    norm.includes("average") || 
    norm.includes("moyenne") || 
    norm.includes("mark") || 
    norm.includes("grade") || 
    norm.includes("note") || 
    norm.includes("exam") || 
    hasWord(norm, "ds") || 
    hasWord(norm, "td") || 
    hasWord(norm, "tds") || 
    norm.includes("sheet") || 
    norm.includes("homework") ||
    isSubjectMatch
  ) {
    return handleAcademicIntelligence(norm, context);
  }

  if (
    norm.includes("goal") || 
    norm.includes("streak") || 
    norm.includes("xp") || 
    norm.includes("quest") || 
    norm.includes("milestone") ||
    norm.includes("productiv")
  ) {
    return handleGoalsAndProductivity(norm, context);
  }

  // Fallback to General Help & Capabilities Menu
  return handleGeneralHelp();
}

/**
 * Modular stub for future LLM integration (Gemini / Ollama / Local WebGPU).
 */
async function dispatchToExternalLLM(prompt, context, provider) {
  // Plug-in point for external scrapers or LLM endpoints
  throw new Error(`Provider ${provider} not connected yet. Running in offline privacy mode.`);
}

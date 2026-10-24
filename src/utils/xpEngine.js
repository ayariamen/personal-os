// xpEngine.js - Gamification, XP calculations, Streaks, and GitHub-style Activity

export function calculateLevelFromXP(xp, divisor = 80) {
  const level = Math.floor(Math.sqrt(xp / divisor)) + 1;
  const currentLevelBaseXP = Math.pow(level - 1, 2) * divisor;
  const nextLevelXP = Math.pow(level, 2) * divisor;
  const xpInCurrentLevel = xp - currentLevelBaseXP;
  const xpNeededForNext = nextLevelXP - currentLevelBaseXP;
  const progressPercent = Math.min(100, Math.max(0, (xpInCurrentLevel / xpNeededForNext) * 100));

  return {
    level,
    totalXP: xp,
    currentLevelBaseXP,
    nextLevelXP,
    xpInCurrentLevel,
    xpNeededForNext,
    progressPercent: Number(progressPercent.toFixed(1))
  };
}

export function getCyberRankTitle(level) {
  if (level >= 30) return "Master Exploit Architect";
  if (level >= 25) return "Kernel Pwn Specialist";
  if (level >= 20) return "Binary Exploitation Engineer";
  if (level >= 15) return "Reverse Engineering Practitioner";
  if (level >= 10) return "CTF Breaker";
  if (level >= 5) return "Low-Level Padawan";
  return "Script Apprentice";
}

export const ACHIEVEMENTS = [
  {
    id: "ach-1",
    title: "Academic Excellence",
    description: "Maintain confirmed academic progression across all semester modules",
    icon: "award",
    category: "Academic",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "ach-2",
    title: "First Blood (Pwn)",
    description: "Conquer your first Binary Exploitation challenge on Root-Me or HTB",
    icon: "zap",
    category: "Cyber",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "ach-3",
    title: "15-Day Flame",
    description: "Maintain an unbroken daily focus streak for over 14 consecutive days",
    icon: "flame",
    category: "Productivity",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "ach-4",
    title: "Graph Theorist",
    description: "Master Dijkstra, Bellman-Ford, and Minimum Spanning Trees in Théorie des graphes",
    icon: "share-2",
    category: "Academic",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "ach-5",
    title: "ROP Chain Architect",
    description: "Construct an exploit utilizing ROP gadgets to bypass NX and ASLR",
    icon: "code",
    category: "Cyber",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "ach-6",
    title: "Employability Pioneer",
    description: "Reach >= 80% readiness on both CV and LinkedIn profiles before graduation",
    icon: "briefcase",
    category: "Career",
    unlocked: false,
    unlockedAt: null
  }
];

/**
 * Generates rolling activity history for the GitHub-style heatmap.
 */
export function generateActivityHeatmapData() {
  const data = [];
  const today = new Date("2026-10-15T09:14:00");
  const daysToShow = 120; // ~4 months of rolling commits

  for (let i = daysToShow - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayOfWeek = d.getDay();

    data.push({
      date: dateStr,
      count: 0,
      dayOfWeek
    });
  }
  return data;
}

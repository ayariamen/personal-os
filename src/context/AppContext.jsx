// AppContext.jsx - Centralized state management with LocalStorage persistence & JSON Backup

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  INITIAL_SUBJECTS,
  INITIAL_TIMETABLE_SLOTS,
  INITIAL_CYBER_SKILLS,
  INITIAL_CTFS,
  INITIAL_NOTES,
  INITIAL_SNIPPETS,
  INITIAL_GOALS,
  INITIAL_CAREER_DATA,
  AUDIO_STREAMS
} from "../data/initialData";
import { generateActivityHeatmapData, ACHIEVEMENTS } from "../utils/xpEngine";

const AppContext = createContext();

const STORAGE_KEY = "AEGIS_PERSONAL_OS_DATA_V2_FRESH";

export function AppProvider({ children }) {
  // Load stored state or use initial
  const [dataLoaded, setDataLoaded] = useState(false);
  const [activeView, setActiveView] = useState("dashboard"); // 'dashboard' | 'university' | 'timetable' | 'cyber' | 'workspace' | 'career' | 'goals'
  
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [timetableSlots, setTimetableSlots] = useState(INITIAL_TIMETABLE_SLOTS);
  const [cyberSkills, setCyberSkills] = useState(INITIAL_CYBER_SKILLS);
  const [ctfs, setCtfs] = useState(INITIAL_CTFS);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [snippets, setSnippets] = useState(INITIAL_SNIPPETS);
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [career, setCareer] = useState(INITIAL_CAREER_DATA);
  const [achievements, setAchievements] = useState(ACHIEVEMENTS);
  const [activityHeatmap, setActivityHeatmap] = useState(generateActivityHeatmapData());
  
  const [academicTarget, setAcademicTarget] = useState(12.0);
  
  // Gamification & XP (Fresh Start at 0)
  const [xp, setXp] = useState({
    academicXP: 0,
    cyberXP: 0,
    totalXP: 0
  });

  const [streak, setStreak] = useState({
    currentDays: 0,
    longestDays: 0,
    lastActiveDate: null
  });

  // Focus & Study Sessions (Empty on Day 0)
  const [studySessions, setStudySessions] = useState([]);

  const [isStudyModalOpen, setIsStudyModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  // Persistent Audio Player
  const [audioState, setAudioState] = useState({
    streamId: "synthwave",
    isPlaying: false,
    volume: 50,
    isMinimized: true,
    customUrl: ""
  });

  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.timetableSlots) setTimetableSlots(parsed.timetableSlots);
        if (parsed.cyberSkills) setCyberSkills(parsed.cyberSkills);
        if (parsed.ctfs) setCtfs(parsed.ctfs);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.snippets) setSnippets(parsed.snippets);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.career) setCareer(parsed.career);
        if (parsed.xp) setXp(parsed.xp);
        if (parsed.streak) setStreak(parsed.streak);
        if (parsed.studySessions) setStudySessions(parsed.studySessions);
        if (parsed.academicTarget !== undefined) setAcademicTarget(parsed.academicTarget);
      }
    } catch (e) {
      console.error("Failed to load saved state:", e);
    }
    setDataLoaded(true);
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (!dataLoaded) return;
    try {
      const payload = {
        subjects,
        timetableSlots,
        cyberSkills,
        ctfs,
        notes,
        snippets,
        goals,
        career,
        xp,
        streak,
        studySessions,
        academicTarget
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error("Failed to persist state:", e);
    }
  }, [subjects, timetableSlots, cyberSkills, ctfs, notes, snippets, goals, career, xp, streak, studySessions, academicTarget, dataLoaded]);

  // Global Keyboard shortcuts (e.g. Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Subject Grade Updater
  const updateSubjectGrades = (subjectId, gradeType, value, isHypothetical = false) => {
    setSubjects(prev => prev.map(sub => {
      if (sub.id !== subjectId) return sub;
      const targetKey = isHypothetical ? "hypotheticalGrades" : "confirmedGrades";
      const current = sub[targetKey] || {};
      return {
        ...sub,
        [targetKey]: {
          ...current,
          [gradeType]: value === "" || value === null ? null : parseFloat(value)
        }
      };
    }));
    showToast(`Updated ${gradeType.toUpperCase()} for ${subjectId}`, "info");
  };

  // Add / Edit CTF
  const addCtf = (newCtf) => {
    const ctfItem = {
      ...newCtf,
      id: "ctf-" + Date.now(),
      date: new Date().toISOString().split("T")[0]
    };
    setCtfs(prev => [ctfItem, ...prev]);
    
    // Award Cyber XP
    const earnedXp = newCtf.difficulty === "Hard" ? 350 : newCtf.difficulty === "Medium" ? 200 : 100;
    addXP(0, earnedXp);
    logActivityCommit();
    showToast(`🏁 CTF Rooted: ${newCtf.name} (+${earnedXp} Cyber XP)!`, "success");
  };

  // Toggle Timetable TD / TP Completed
  const toggleTimetableTask = (slotId, type) => {
    setTimetableSlots(prev => prev.map(slot => {
      if (slot.id !== slotId) return slot;
      const key = type === "TD" ? "tdCompleted" : "tpCompleted";
      const nextVal = !slot[key];
      return { ...slot, [key]: nextVal };
    }));
    showToast(`Updated ${type} completion status`, "success");
    addXP(40, 0);
    logActivityCommit();
  };

  // Log activity commit for heatmap
  const logActivityCommit = () => {
    const todayStr = "2026-10-15";
    setActivityHeatmap(prev => prev.map(item => {
      if (item.date === todayStr) {
        return { ...item, count: item.count + 1 };
      }
      return item;
    }));
  };

  // Add XP
  const addXP = (academicAmount = 0, cyberAmount = 0) => {
    setXp(prev => ({
      academicXP: prev.academicXP + academicAmount,
      cyberXP: prev.cyberXP + cyberAmount,
      totalXP: prev.totalXP + academicAmount + cyberAmount
    }));
  };

  // Record completed study session
  const completeStudySession = ({ subjectId, topic, durationMin, notes: sessionNotes, isCyber }) => {
    const earnedXp = Math.round(durationMin * 2);
    const newSession = {
      id: "sess-" + Date.now(),
      subjectId: subjectId || null,
      isCyber: !!isCyber,
      topic,
      durationMin,
      date: new Date().toISOString(),
      xpEarned: earnedXp,
      notes: sessionNotes
    };
    setStudySessions(prev => [newSession, ...prev]);

    if (isCyber) {
      addXP(0, earnedXp);
    } else {
      addXP(earnedXp, 0);
    }

    logActivityCommit();
    showToast(`Focus session logged: ${durationMin}m (+${earnedXp} XP)`, "success");
  };

  // Toggle Goal Completed
  const toggleGoal = (tier, goalId) => {
    setGoals(prev => {
      const tierGoals = prev[tier] || [];
      const updated = tierGoals.map(g => {
        if (g.id !== goalId) return g;
        const nextCompleted = !g.completed;
        if (nextCompleted && g.xp) {
          addXP(g.category === "Cyber" ? 0 : g.xp, g.category === "Cyber" ? g.xp : 0);
          showToast(`🎯 Goal achieved: "${g.title}" (+${g.xp} XP)`, "success");
          logActivityCommit();
        }
        return { ...g, completed: nextCompleted };
      });
      return { ...prev, [tier]: updated };
    });
  };

  // Reset to default factory state
  const resetToFactoryDefaults = () => {
    if (window.confirm("Are you sure you want to reset all data to default initial values?")) {
      setSubjects(INITIAL_SUBJECTS);
      setTimetableSlots(INITIAL_TIMETABLE_SLOTS);
      setCyberSkills(INITIAL_CYBER_SKILLS);
      setCtfs(INITIAL_CTFS);
      setNotes(INITIAL_NOTES);
      setSnippets(INITIAL_SNIPPETS);
      setGoals(INITIAL_GOALS);
      setCareer(INITIAL_CAREER_DATA);
      localStorage.removeItem(STORAGE_KEY);
      showToast("Reset to initial defaults", "info");
    }
  };

  // Export JSON backup
  const exportDataJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      subjects,
      timetableSlots,
      cyberSkills,
      ctfs,
      notes,
      snippets,
      goals,
      career,
      xp,
      streak,
      studySessions,
      academicTarget
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AegisOS-Backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup exported successfully", "success");
  };

  // Import JSON backup
  const importDataJson = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.timetableSlots) setTimetableSlots(parsed.timetableSlots);
        if (parsed.cyberSkills) setCyberSkills(parsed.cyberSkills);
        if (parsed.ctfs) setCtfs(parsed.ctfs);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.snippets) setSnippets(parsed.snippets);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.career) setCareer(parsed.career);
        if (parsed.xp) setXp(parsed.xp);
        if (parsed.streak) setStreak(parsed.streak);
        if (parsed.studySessions) setStudySessions(parsed.studySessions);
        if (parsed.academicTarget !== undefined) setAcademicTarget(parsed.academicTarget);
        showToast("System state imported successfully", "success");
      } catch (err) {
        showToast("Invalid JSON backup file", "error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <AppContext.Provider value={{
      activeView,
      setActiveView,
      subjects,
      setSubjects,
      academicTarget,
      setAcademicTarget,
      updateSubjectGrades,
      timetableSlots,
      setTimetableSlots,
      toggleTimetableTask,
      cyberSkills,
      setCyberSkills,
      ctfs,
      addCtf,
      notes,
      setNotes,
      snippets,
      setSnippets,
      goals,
      toggleGoal,
      career,
      setCareer,
      achievements,
      activityHeatmap,
      xp,
      addXP,
      streak,
      studySessions,
      completeStudySession,
      isStudyModalOpen,
      setIsStudyModalOpen,
      isSearchOpen,
      setIsSearchOpen,
      isCopilotOpen,
      setIsCopilotOpen,
      audioState,
      setAudioState,
      toast,
      showToast,
      resetToFactoryDefaults,
      exportDataJson,
      importDataJson
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

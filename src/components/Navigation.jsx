// Navigation.jsx - Persistent top navigation bar & command header

import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  Shield, 
  GraduationCap, 
  Calendar, 
  Terminal, 
  BookOpen, 
  Target, 
  Briefcase, 
  Search, 
  Play, 
  Flame, 
  Download, 
  Upload, 
  RotateCcw,
  Sparkles,
  Bot
} from "lucide-react";
import { calculateLevelFromXP, getCyberRankTitle } from "../utils/xpEngine";

export default function Navigation() {
  const { 
    activeView, 
    setActiveView, 
    streak, 
    xp, 
    setIsStudyModalOpen, 
    setIsSearchOpen,
    isCopilotOpen,
    setIsCopilotOpen,
    exportDataJson,
    importDataJson,
    resetToFactoryDefaults
  } = useApp();

  const [currentTime, setCurrentTime] = useState("");
  const fileInputRef = React.useRef(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const overallLevel = calculateLevelFromXP(xp.totalXP, 80);
  const cyberLevel = calculateLevelFromXP(xp.cyberXP, 70);
  const cyberTitle = getCyberRankTitle(cyberLevel.level);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Sparkles },
    { id: "university", label: "University Engine", icon: GraduationCap },
    { id: "timetable", label: "Timetable", icon: Calendar },
    { id: "cyber", label: "Cyber & Pwn ⭐", icon: Terminal },
    { id: "workspace", label: "Workspace & Code", icon: BookOpen },
    { id: "goals", label: "Goals & Streaks", icon: Target },
    { id: "career", label: "Career & CV", icon: Briefcase },
  ];

  return (
    <header style={{
      position: "sticky",
      top: 0,
      zIndex: 100,
      background: "rgba(11, 15, 25, 0.88)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border-subtle)",
      padding: "10px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "16px"
    }}>
      {/* Brand & Status */}
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <div 
          onClick={() => setActiveView("dashboard")}
          style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
        >
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #00f2fe 0%, #a855f7 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#070a12",
            boxShadow: "0 0 16px rgba(0, 242, 254, 0.35)"
          }}>
            <Shield size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontWeight: 800, fontSize: "1.05rem", letterSpacing: "-0.02em", color: "#fff" }}>
                AEGIS<span style={{ color: "var(--cyan-primary)" }}>OS</span>
              </span>
              <span className="badge badge-special" style={{ fontSize: "0.68rem", padding: "1px 6px" }}>
                2026/27
              </span>
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }}></span>
              <span>{cyberTitle} • Lvl {cyberLevel.level}</span>
            </div>
          </div>
        </div>

        {/* Global Search Button */}
        <button 
          onClick={() => setIsSearchOpen(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 12px",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "8px",
            color: "var(--text-muted)",
            fontSize: "0.8rem",
            cursor: "pointer",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--border-focus)"}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border-subtle)"}
        >
          <Search size={14} />
          <span>Quick Find...</span>
          <kbd style={{ 
            background: "rgba(255,255,255,0.08)", 
            padding: "2px 5px", 
            borderRadius: "4px", 
            fontSize: "0.7rem",
            fontFamily: "var(--font-mono)"
          }}>Ctrl K</kbd>
        </button>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "7px 13px",
                borderRadius: "9px",
                fontSize: "0.84rem",
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "#ffffff" : "var(--text-muted)",
                background: isActive ? "rgba(0, 242, 254, 0.12)" : "transparent",
                border: isActive ? "1px solid rgba(0, 242, 254, 0.35)" : "1px solid transparent",
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = "transparent";
              }}
            >
              <Icon size={15} color={isActive ? "var(--cyan-primary)" : "currentColor"} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Actions: Study Trigger, Streak, Time & Backup */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {/* AI Copilot Quick Launcher */}
        <button
          onClick={() => setIsCopilotOpen(prev => !prev)}
          className="btn"
          title="Toggle AI Copilot (Ctrl+J)"
          style={{
            padding: "6px 12px",
            fontSize: "0.82rem",
            background: isCopilotOpen ? "rgba(0, 242, 254, 0.2)" : "rgba(255, 255, 255, 0.06)",
            border: isCopilotOpen ? "1px solid rgba(0, 242, 254, 0.5)" : "1px solid var(--border-subtle)",
            color: isCopilotOpen ? "var(--cyan-primary)" : "var(--text-main)",
            gap: "6px"
          }}
        >
          <Bot size={14} color="var(--cyan-primary)" />
          <span>COPILOT</span>
        </button>

        {/* Interactive Study Session Trigger */}
        <button 
          onClick={() => setIsStudyModalOpen(true)}
          className="btn btn-primary"
          style={{ padding: "6px 14px", fontSize: "0.82rem" }}
        >
          <Play size={13} fill="currentColor" />
          <span>START STUDY</span>
        </button>

        {/* Streak Indicator */}
        <div 
          onClick={() => setActiveView("goals")}
          title="Daily Focus Streak (click to view goals & heatmap)"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5px",
            padding: "5px 10px",
            background: "rgba(245, 158, 11, 0.12)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            borderRadius: "8px",
            color: "#fbbf24",
            fontSize: "0.82rem",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          <Flame size={15} fill="#f59e0b" color="#f59e0b" />
          <span className="mono">{streak.currentDays}d</span>
        </div>

        {/* Real-time Clock */}
        <div className="mono" style={{ fontSize: "0.8rem", color: "var(--text-muted)", minWidth: "62px" }}>
          {currentTime}
        </div>

        {/* Data Persistence Tools */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <button
            onClick={exportDataJson}
            title="Export JSON Backup of Personal OS"
            className="btn btn-secondary"
            style={{ padding: "6px", borderRadius: "8px" }}
          >
            <Download size={14} />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import JSON Backup"
            className="btn btn-secondary"
            style={{ padding: "6px", borderRadius: "8px" }}
          >
            <Upload size={14} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            accept=".json"
            onChange={(e) => {
              if (e.target.files?.[0]) importDataJson(e.target.files[0]);
            }}
          />
          <button
            onClick={resetToFactoryDefaults}
            title="Reset to Factory Defaults"
            className="btn btn-secondary"
            style={{ padding: "6px", borderRadius: "8px", color: "var(--text-dim)" }}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}

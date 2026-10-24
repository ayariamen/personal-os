// Navigation.jsx - Left Sidebar & TopBar matching Aegis OS reference design

import React, { useRef } from "react";
import { useApp } from "../context/AppContext";
import {
  Home,
  GraduationCap,
  Shield,
  Flag,
  Clock,
  FileText,
  Briefcase,
  Code2,
  Target,
  Settings,
  Search,
  Bell,
  Moon,
  Bot,
  Download,
  Upload,
  RotateCcw,
} from "lucide-react";

export function AegisDeltaLogo({ size = 28, glow = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      style={{
        filter: glow ? "drop-shadow(0 0 8px rgba(0, 242, 254, 0.45))" : "none",
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id="aegisDeltaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f2fe" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path
        d="M50 10 L12 88 L38 88 L50 62 L62 88 L88 88 Z"
        fill="url(#aegisDeltaGrad)"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: "dashboard",   label: "Home",           icon: Home },
  { id: "university",  label: "Academic",        icon: GraduationCap },
  { id: "cyber",       label: "Cybersecurity",   icon: Shield },
  { id: "ctfs",        label: "CTFs",            icon: Flag },
  { id: "timetable",   label: "Study Sessions",  icon: Clock },
  { id: "workspace",   label: "Notes",           icon: FileText },
  { id: "career",      label: "Career",          icon: Briefcase },
  { id: "projects",    label: "Projects",        icon: Code2 },
  { id: "goals",       label: "Goals",           icon: Target },
  { id: "settings",    label: "Settings",        icon: Settings },
];

export default function Navigation() {
  const {
    activeView,
    setActiveView,
    importDataJson,
  } = useApp();

  const fileInputRef = useRef(null);

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-logo" onClick={() => setActiveView("dashboard")}>
        <AegisDeltaLogo size={32} />
        <div className="sidebar-logo-text">
          <div className="sidebar-brand">
            AEGIS <span>OS</span>
          </div>
          <div className="sidebar-tagline">Discipline • Progress • Freedom</div>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`sidebar-nav-item ${isActive ? "active" : ""}`}
              id={`nav-${item.id}`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Quote & Status */}
      <div className="sidebar-footer">
        <div className="sidebar-quote-box">
          <p className="sidebar-quote-text">
            "The best time to plant a tree was 20 years ago. The second best time is now."
          </p>
          <span className="sidebar-quote-author">— Chinese Proverb</span>
          <div className="sidebar-quote-watermark">
            <AegisDeltaLogo size={42} glow={false} />
          </div>
        </div>

        <div className="sidebar-version-wrap">
          <span className="sidebar-version">Aegis OS v1.0.0</span>
          <div className="sidebar-online">
            <span className="online-dot" />
            <span>System Online</span>
          </div>
        </div>
      </div>

      {/* Hidden file input for import */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".json"
        onChange={(e) => {
          if (e.target.files?.[0]) importDataJson(e.target.files[0]);
        }}
      />
    </aside>
  );
}

// TopBar Component
export function TopBar() {
  const {
    setIsSearchOpen,
    setIsCopilotOpen,
    isCopilotOpen,
    exportDataJson,
    importDataJson,
    resetToFactoryDefaults,
  } = useApp();

  const fileInputRef = useRef(null);

  return (
    <header className="topbar">
      {/* Search Input */}
      <div className="topbar-search" onClick={() => setIsSearchOpen(true)}>
        <Search size={15} className="topbar-search-icon" />
        <span className="topbar-search-placeholder">Search anything...</span>
        <kbd className="topbar-kbd">Ctrl K</kbd>
      </div>

      {/* Actions & Profile */}
      <div className="topbar-actions">
        {/* Dark mode button */}
        <button className="topbar-icon-btn" title="Toggle theme">
          <Moon size={17} />
        </button>

        {/* Notification bell with badge */}
        <button className="topbar-icon-btn topbar-bell-btn" title="Notifications">
          <Bell size={17} />
          <span className="topbar-notification-badge">1</span>
        </button>

        {/* AI Copilot shortcut */}
        <button
          className={`topbar-icon-btn ${isCopilotOpen ? "active" : ""}`}
          onClick={() => setIsCopilotOpen((prev) => !prev)}
          title="Open Aegis Coach"
          style={{ color: isCopilotOpen ? "#00f2fe" : undefined }}
        >
          <Bot size={17} />
        </button>

        {/* Data tools */}
        <button className="topbar-icon-btn" title="Export backup" onClick={exportDataJson}>
          <Download size={15} />
        </button>
        <button className="topbar-icon-btn" title="Import backup" onClick={() => fileInputRef.current?.click()}>
          <Upload size={15} />
        </button>
        <button className="topbar-icon-btn" title="Reset to defaults" onClick={resetToFactoryDefaults} style={{ color: "#f43f5e" }}>
          <RotateCcw size={15} />
        </button>

        {/* User Profile Pill */}
        <div className="topbar-user">
          <div className="topbar-avatar">A</div>
          <div className="topbar-user-info">
            <span className="topbar-username">Ayariamen</span>
            <span className="topbar-role">Student • Learner • Builder</span>
          </div>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".json"
        onChange={(e) => {
          if (e.target.files?.[0]) importDataJson(e.target.files[0]);
        }}
      />
    </header>
  );
}

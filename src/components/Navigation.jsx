// Navigation.jsx - Left Sidebar & TopBar matching Aegis OS mockup

import React, { useState, useRef } from "react";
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
  Sun,
  X,
  Check,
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
  const { activeView, setActiveView } = useApp();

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
    </aside>
  );
}

// TopBar Component
export function TopBar() {
  const {
    setIsSearchOpen,
    setActiveView,
    showToast,
  } = useApp();

  const [isThemeAlt, setIsThemeAlt] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const notifRef = useRef(null);

  const notifications = [
    { id: 1, title: "Next Exam Approaching", time: "12 days remaining", desc: "Networks & Protocols Midterm exam schedule posted." },
    { id: 2, title: "Milestone Unlocked", time: "2 hours ago", desc: "Successfully completed picoCTF buffer overflow challenge." },
    { id: 3, title: "Study Streak Active", time: "Today", desc: "3-day study streak maintained! Keep up the momentum." },
  ];

  const handleToggleTheme = () => {
    setIsThemeAlt(prev => !prev);
    if (showToast) {
      showToast(!isThemeAlt ? "Theme accent: Cyan / Electric Blue" : "Theme accent: Deep Obsidian Cyber", "info");
    }
  };

  const handleMarkAllRead = () => {
    setUnreadCount(0);
    if (showToast) showToast("All notifications marked as read", "success");
  };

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
        <button
          className="topbar-icon-btn"
          title="Toggle Theme Accent"
          onClick={handleToggleTheme}
        >
          {isThemeAlt ? <Sun size={17} color="#fbbf24" /> : <Moon size={17} />}
        </button>

        {/* Notification bell with popover */}
        <div style={{ position: "relative" }} ref={notifRef}>
          <button
            className="topbar-icon-btn topbar-bell-btn"
            title="Notifications"
            onClick={() => setIsNotifOpen(prev => !prev)}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="topbar-notification-badge">{unreadCount}</span>
            )}
          </button>

          {isNotifOpen && (
            <div
              style={{
                position: "absolute",
                top: "44px",
                right: "0",
                width: "320px",
                background: "rgba(11, 17, 30, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "14px",
                padding: "12px",
                boxShadow: "0 12px 40px rgba(0, 0, 0, 0.6)",
                zIndex: 100,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "8px" }}>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#fff" }}>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{ fontSize: "0.68rem", color: "#38bdf8", background: "transparent", border: "none", cursor: "pointer" }}
                  >
                    Mark read
                  </button>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: "8px", background: "rgba(255,255,255,0.03)", borderRadius: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", fontWeight: 600, color: "#f1f5f9" }}>
                      <span>{n.title}</span>
                      <span style={{ fontSize: "0.64rem", color: "var(--text-dim)" }}>{n.time}</span>
                    </div>
                    <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", margin: "4px 0 0", lineHeight: 1.35 }}>
                      {n.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div
          className="topbar-user"
          onClick={() => setActiveView("settings")}
          title="Open Profile & Settings"
        >
          <div className="topbar-avatar">A</div>
          <div className="topbar-user-info">
            <span className="topbar-username">Ayariamen</span>
            <span className="topbar-role">Student • Learner • Builder</span>
          </div>
        </div>
      </div>
    </header>
  );
}

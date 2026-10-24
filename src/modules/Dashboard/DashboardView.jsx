// DashboardView.jsx - Pixel-accurate recreation of reference design with fully working buttons & tasks

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  calculateUniversityMetrics,
  calculateSubjectGrade,
  OFFICIAL_DIVISOR,
} from "../../utils/calculations";
import {
  Target,
  Flame,
  GraduationCap,
  Shield,
  Play,
  FileText,
  CalendarDays,
  Bot,
  Circle,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Flag,
  Zap,
  TrendingUp,
  Plus,
  Send,
  Check,
  CheckCircle2,
  Sliders,
  Compass,
  X,
} from "lucide-react";
import { AegisDeltaLogo } from "../../components/Navigation";

// ─── Mini Components ─────────────────────────────────────────────────────────

function ProgressBar({ value, color = "linear-gradient(90deg, #3b82f6, #00f2fe)", height = 5 }) {
  return (
    <div className="db-progress-track" style={{ height }}>
      <div
        className="db-progress-fill"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          background: color,
        }}
      />
    </div>
  );
}

function DonutChart({ pct = 68, size = 96, stroke = 11 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <defs>
          <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="60%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        {/* Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#donutGrad)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{
            filter: "drop-shadow(0 0 8px rgba(0, 242, 254, 0.45))",
            transition: "stroke-dasharray 1s ease",
          }}
        />
      </svg>
      <div className="donut-center-label">
        <span className="donut-pct">{pct}%</span>
      </div>
    </div>
  );
}

// Mini Sparkline for Study Streak
function StreakSparkline() {
  return (
    <div style={{ width: "100%", height: 32, margin: "6px 0 2px" }}>
      <svg width="100%" height="32" viewBox="0 0 100 32" preserveAspectRatio="none">
        <defs>
          <linearGradient id="streakAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path
          d="M0 24 Q18 8 36 20 T72 12 T100 16 L100 32 L0 32 Z"
          fill="url(#streakAreaGrad)"
        />
        <path
          d="M0 24 Q18 8 36 20 T72 12 T100 16"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

// Mini Bar Chart for Completed CTFs
function AscendingBars() {
  const bars = [25, 38, 52, 65, 80, 100];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 32, margin: "6px 0 2px" }}>
      {bars.map((h, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: `${h}%`,
            background: "linear-gradient(180deg, #38bdf8, #2563eb)",
            borderRadius: 2,
            opacity: 0.4 + (i / bars.length) * 0.6,
          }}
        />
      ))}
    </div>
  );
}

// Dynamic Interactive Mini Calendar
function MiniCalendar() {
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // Default to November 2024 per reference mockup
  const [currentDate, setCurrentDate] = useState(new Date(2024, 10, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleDateString("en-US", { month: "long" });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Offset where Monday is index 0
  const offset = firstDay === 0 ? 6 : firstDay - 1;

  const cells = [];
  // Previous month trailing days
  for (let i = offset - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, dim: true });
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const isNov14 = year === 2024 && month === 10 && d === 14;
    cells.push({ day: d, active: isNov14 });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="db-card db-card-calendar">
      <div className="db-calendar-header">
        <span className="db-calendar-title">{monthName} {year}</span>
        <div className="db-calendar-arrows">
          <button className="cal-nav-btn" onClick={handlePrevMonth} aria-label="Previous month">
            <ChevronLeft size={13} />
          </button>
          <button className="cal-nav-btn" onClick={handleNextMonth} aria-label="Next month">
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className="db-calendar-grid">
        {daysOfWeek.map((d) => (
          <div key={d} className="db-calendar-dayname">{d}</div>
        ))}
        {cells.slice(0, 35).map((cell, idx) => (
          <div
            key={idx}
            className={`db-calendar-cell ${cell.dim ? "dim" : ""} ${cell.active ? "active" : ""}`}
          >
            {cell.day}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Dashboard Component ──────────────────────────────────────────────────

export default function DashboardView() {
  const {
    subjects = [],
    ctfs = [],
    goals = { daily: [], weekly: [] },
    streak = { currentDays: 3, longestDays: 12 },
    setActiveView,
    setIsStudyModalOpen,
    setIsCopilotOpen,
    showToast,
  } = useApp();

  const completedCTFs = ctfs.filter((c) => c.solved).length;
  const activeGoalsCount = [...(goals.daily || []), ...(goals.weekly || [])].filter((g) => !g.completed).length;

  // Top subjects matching reference image
  const defaultSubjects = [
    { name: "Computer Networks",     pct: 78, letter: "B+" },
    { name: "Operating Systems",      pct: 65, letter: "B" },
    { name: "Mathematics for CS",     pct: 52, letter: "C+" },
    { name: "Security Fundamentals",  pct: 71, letter: "B+" },
    { name: "Programming (C/C++)",    pct: 88, letter: "A" },
  ];

  // Cyber skills matching reference image
  const cyberRows = [
    { name: "Binary Exploitation",   level: 3, pct: 60 },
    { name: "Reverse Engineering",    level: 2, pct: 45 },
    { name: "Web Security",           level: 2, pct: 50 },
    { name: "Linux & Networking",     level: 3, pct: 70 },
    { name: "CTFs & Competitions",    level: 2, pct: 55 },
    { name: "Scripting & Automation", level: 2, pct: 40 },
  ];

  // Stateful interactive Upcoming Tasks
  const [tasks, setTasks] = useState([
    { id: 1, title: "Finish OS lab report",      due: "Today • Academic",       priority: "High",   prioColor: "#ef4444", completed: false },
    { id: 2, title: "Study for Networks exam",   due: "Tomorrow • Academic",    priority: "High",   prioColor: "#ef4444", completed: false },
    { id: 3, title: "Finish TryHackMe room",     due: "Nov 16 • Cybersecurity", priority: "Medium", prioColor: "#f59e0b", completed: false },
    { id: 4, title: "Update CV & LinkedIn",      due: "Nov 18 • Career",        priority: "Medium", prioColor: "#f59e0b", completed: false },
    { id: 5, title: "Review CTF writeups",       due: "Nov 20 • CTFs",          priority: "Low",    prioColor: "#10b981", completed: false },
  ]);

  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Academic");

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.completed;
        if (showToast) {
          showToast(nextState ? `Completed: ${t.title}` : `Reopened: ${t.title}`, "info");
        }
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      due: `Today • ${newTaskCategory}`,
      priority: "Medium",
      prioColor: "#f59e0b",
      completed: false,
    };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle("");
    setIsAddingTask(false);
    if (showToast) showToast("Task created successfully", "success");
  };

  // Recent Activity
  const recentActivity = [
    {
      icon: Check,
      iconBg: "#10b981",
      title: "Completed: picoCTF - buffer overflow",
      meta: "CTF • 2 hours ago",
    },
    {
      icon: Clock,
      iconBg: "#3b82f6",
      title: "Finished study session (2h 15m)",
      meta: "Study Session • 4 hours ago",
    },
    {
      icon: Shield,
      iconBg: "#3b82f6",
      title: "Updated skill: Reverse Engineering",
      meta: "Cybersecurity • 1 day ago",
    },
    {
      icon: FileText,
      iconBg: "#3b82f6",
      title: "Added note: x86 Assembly Basics",
      meta: "Notes • 1 day ago",
    },
    {
      icon: Flag,
      iconBg: "#f59e0b",
      title: "Reached milestone: 10 CTFs",
      meta: "CTF • 2 days ago",
    },
  ];

  // Career Roadmap
  const careerSteps = [
    { title: "Build strong foundation",           status: "active",  sub: "In progress • 3/5 areas" },
    { title: "Gain real-world experience",        status: "pending", sub: "Not started • 0/3" },
    { title: "Build portfolio & personal projects",status: "pending", sub: "Not started • 0/5" },
    { title: "Apply for internships / jobs",      status: "pending", sub: "Not started • 0/4" },
    { title: "Act on long-term goals",            status: "pending", sub: "Not started • 0/3" },
  ];

  // Quick Access buttons
  const quickAccessButtons = [
    { label: "Study\nSession",        icon: Clock,        action: () => setIsStudyModalOpen(true) },
    { label: "New CTF\nChallenge",    icon: Flag,         action: () => setActiveView("ctfs") },
    { label: "Open\nNotes",           icon: FileText,     action: () => setActiveView("workspace") },
    { label: "View\nSkills",          icon: Sliders,      action: () => setActiveView("cyber") },
    { label: "Update\nGoals",         icon: Compass,      action: () => setActiveView("goals") },
    { label: "View\nCalendar",        icon: CalendarDays, action: () => setActiveView("timetable") },
  ];

  return (
    <div className="dashboard-container">
      {/* ─── Hero Banner ────────────────────────────────────────────────────── */}
      <div className="db-hero-banner">
        <div className="db-hero-content">
          <div className="db-hero-left">
            <h1 className="db-hero-title">
              Welcome back, <span className="db-hero-name">Ayariamen</span>
            </h1>
            <p className="db-hero-subtitle">Better habits. Stronger skills. Bigger goals.</p>

            <div className="db-hero-chips">
              <div
                className="db-chip"
                onClick={() => setActiveView("cyber")}
                style={{ cursor: "pointer" }}
                title="View Cybersecurity progress"
              >
                <span className="db-chip-dot green" />
                <span>Cyber progress</span>
                <ArrowRight size={11} className="db-chip-arrow" />
                <span className="db-chip-val cyan">Keep going</span>
              </div>

              <div
                className="db-chip"
                onClick={() => setActiveView("university")}
                style={{ cursor: "pointer" }}
                title="View Academic exams"
              >
                <span className="db-chip-dot purple" />
                <span>Next exam</span>
                <ArrowRight size={11} className="db-chip-arrow" />
                <span className="db-chip-val purple">12 days</span>
              </div>

              <div
                className="db-chip"
                onClick={() => setIsStudyModalOpen(true)}
                style={{ cursor: "pointer" }}
                title="Log / Start Study Session"
              >
                <Clock size={13} className="db-chip-icon" />
                <span>Study time today</span>
                <ArrowRight size={11} className="db-chip-arrow" />
                <span className="db-chip-val gold">4h 30m</span>
              </div>
            </div>
          </div>

          <div className="db-hero-quote-card">
            <div className="db-quote-mark">“</div>
            <p className="db-quote-text">
              Discipline is the bridge between your goals and your freedom.
            </p>
            <div className="db-quote-line" />
          </div>
        </div>
      </div>

      {/* ─── Row 1: 5 Stat Cards ────────────────────────────────────────────── */}
      <div className="db-grid-row-1">
        {/* Card 1: Overall Progress */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <GraduationCap size={15} className="title-icon blue" /> Overall Progress
            </span>
          </div>

          <div className="db-overall-content">
            <div className="db-donut-wrap">
              <DonutChart pct={68} size={92} stroke={11} />
            </div>

            <div className="db-progress-breakdown">
              <div className="breakdown-row">
                <span className="breakdown-bullet blue"><GraduationCap size={11} /></span>
                <span className="breakdown-label">Academic</span>
                <div className="breakdown-bar">
                  <ProgressBar value={72} color="#3b82f6" height={4} />
                </div>
                <span className="breakdown-pct">72%</span>
              </div>

              <div className="breakdown-row">
                <span className="breakdown-bullet cyan"><Shield size={11} /></span>
                <span className="breakdown-label">Cybersecurity</span>
                <div className="breakdown-bar">
                  <ProgressBar value={64} color="#00f2fe" height={4} />
                </div>
                <span className="breakdown-pct">64%</span>
              </div>

              <div className="breakdown-row">
                <span className="breakdown-bullet purple"><Flag size={11} /></span>
                <span className="breakdown-label">CTFs</span>
                <div className="breakdown-bar">
                  <ProgressBar value={58} color="#a855f7" height={4} />
                </div>
                <span className="breakdown-pct">58%</span>
              </div>

              <div className="breakdown-row">
                <span className="breakdown-bullet red"><Target size={11} /></span>
                <span className="breakdown-label">Career</span>
                <div className="breakdown-bar">
                  <ProgressBar value={42} color="#f43f5e" height={4} />
                </div>
                <span className="breakdown-pct">42%</span>
              </div>
            </div>
          </div>

          <div className="db-overall-footer">
            <TrendingUp size={13} className="footer-trend-icon" />
            <span>You're making steady progress. Keep it up.</span>
          </div>
        </div>

        {/* Card 2: Active Goals */}
        <div className="db-card db-stat-center">
          <div className="db-card-header">
            <span className="db-card-title">
              <Target size={15} className="title-icon cyan" /> Active Goals
            </span>
          </div>
          <div className="db-giant-number">{activeGoalsCount || 4}</div>
          <div className="db-stat-sub">In progress</div>
          <div className="db-card-bottom-action">
            <button className="db-viewall-link" onClick={() => setActiveView("goals")}>
              View all <ArrowRight size={11} />
            </button>
          </div>
        </div>

        {/* Card 3: Study Streak */}
        <div className="db-card db-stat-center">
          <div className="db-card-header">
            <span className="db-card-title">
              <Flame size={15} className="title-icon amber" /> Study Streak
            </span>
          </div>
          <div className="db-giant-number">{streak.currentDays || 3}</div>
          <div className="db-stat-sub">days</div>
          <StreakSparkline />
          <div className="db-stat-caption">
            Longest: <span className="highlight-val">{streak.longestDays || 12} days</span>
          </div>
        </div>

        {/* Card 4: Completed CTFs */}
        <div className="db-card db-stat-center">
          <div className="db-card-header">
            <span className="db-card-title">
              <Flag size={15} className="title-icon blue" /> Completed CTFs
            </span>
          </div>
          <div className="db-giant-number">{completedCTFs || 12}</div>
          <div className="db-stat-sub">total</div>
          <AscendingBars />
          <div className="db-card-bottom-action">
            <button className="db-viewall-link" onClick={() => setActiveView("ctfs")}>
              View all <ArrowRight size={11} />
            </button>
          </div>
        </div>

        {/* Card 5: Dynamic Calendar */}
        <MiniCalendar />
      </div>

      {/* ─── Row 2: Academic + Cyber + Upcoming Tasks ────────────────────────── */}
      <div className="db-grid-row-2">
        {/* Academic Progress */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <GraduationCap size={15} className="title-icon blue" /> Academic Progress
            </span>
            <button className="db-viewall-link" onClick={() => setActiveView("university")}>
              View all <ArrowRight size={11} />
            </button>
          </div>

          <div className="db-progress-list">
            {defaultSubjects.map((sub, i) => (
              <div key={i} className="db-progress-item">
                <div className="db-progress-meta">
                  <span className="item-name">{sub.name}</span>
                  <div className="item-right">
                    <span className="item-pct">{sub.pct}%</span>
                    <span className="item-grade">{sub.letter}</span>
                  </div>
                </div>
                <ProgressBar value={sub.pct} color="linear-gradient(90deg, #2563eb, #38bdf8)" height={5} />
              </div>
            ))}
          </div>
        </div>

        {/* Cybersecurity Skills */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <Shield size={15} className="title-icon cyan" /> Cybersecurity Skills
            </span>
            <button className="db-viewall-link" onClick={() => setActiveView("cyber")}>
              View all <ArrowRight size={11} />
            </button>
          </div>

          <div className="db-progress-list">
            {cyberRows.map((skill, i) => (
              <div key={i} className="db-progress-item">
                <div className="db-progress-meta">
                  <span className="item-name">{skill.name}</span>
                  <div className="item-right">
                    <span className="item-lvl-tag">Lv. {skill.level}</span>
                    <span className="item-pct">{skill.pct}%</span>
                  </div>
                </div>
                <ProgressBar value={skill.pct} color="linear-gradient(90deg, #3b82f6, #00f2fe)" height={5} />
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <CheckCircle2 size={15} className="title-icon blue" /> Upcoming Tasks
            </span>
            <button
              className="db-add-task-btn"
              aria-label="Add task"
              onClick={() => setIsAddingTask(prev => !prev)}
              title="Add a new task"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Add task inline form */}
          {isAddingTask && (
            <form onSubmit={handleCreateTask} style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
              <input
                type="text"
                placeholder="New task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="input-field"
                style={{ height: "30px", fontSize: "0.75rem", padding: "4px 8px" }}
                autoFocus
              />
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="input-field"
                style={{ width: "90px", height: "30px", fontSize: "0.7rem", padding: "2px" }}
              >
                <option value="Academic">Academic</option>
                <option value="Cyber">Cyber</option>
                <option value="Career">Career</option>
                <option value="CTFs">CTFs</option>
              </select>
              <button type="submit" className="btn btn-primary" style={{ padding: "0 10px", height: "30px", fontSize: "0.75rem" }}>
                Add
              </button>
            </form>
          )}

          <div className="db-tasks-list">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="db-task-item"
                style={{ opacity: task.completed ? 0.5 : 1, transition: "opacity 0.2s" }}
              >
                <div
                  className="task-radio-circle"
                  onClick={() => toggleTask(task.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: task.completed ? "rgba(16, 185, 129, 0.2)" : "transparent",
                    borderColor: task.completed ? "#10b981" : "#475569",
                  }}
                  title={task.completed ? "Mark incomplete" : "Mark completed"}
                >
                  {task.completed && <Check size={10} color="#10b981" strokeWidth={3} />}
                </div>
                <div className="task-info">
                  <span className="task-title" style={{ textDecoration: task.completed ? "line-through" : "none" }}>
                    {task.title}
                  </span>
                  <span className="task-meta">{task.due}</span>
                </div>
                <span
                  className="task-priority-badge"
                  style={{
                    color: task.prioColor,
                    backgroundColor: `${task.prioColor}1a`,
                    borderColor: `${task.prioColor}40`,
                  }}
                >
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Row 3: Activity + Career + Quick Access + Coach ─────────────────── */}
      <div className="db-grid-row-3">
        {/* Recent Activity */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <Zap size={15} className="title-icon amber" /> Recent Activity
            </span>
            <button className="db-viewall-link" onClick={() => setActiveView("timetable")}>
              View all <ArrowRight size={11} />
            </button>
          </div>

          <div className="db-activity-list">
            {recentActivity.map((act, i) => {
              const Icon = act.icon;
              return (
                <div key={i} className="db-activity-item">
                  <div
                    className="activity-icon-wrap"
                    style={{
                      background: `${act.iconBg}20`,
                      borderColor: `${act.iconBg}40`,
                    }}
                  >
                    <Icon size={12} style={{ color: act.iconBg }} />
                  </div>
                  <div className="activity-details">
                    <span className="activity-title">{act.title}</span>
                    <span className="activity-meta">{act.meta}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Career Roadmap */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <Target size={15} className="title-icon cyan" /> Career Roadmap
            </span>
            <button className="db-viewall-link" onClick={() => setActiveView("career")}>
              View plan <ArrowRight size={11} />
            </button>
          </div>

          <div className="db-roadmap-timeline">
            {careerSteps.map((step, i) => (
              <div key={i} className="roadmap-step">
                <div className="roadmap-indicator">
                  <div className={`roadmap-node ${step.status}`}>
                    {step.status === "active" && <Check size={9} strokeWidth={3} />}
                  </div>
                  {i < careerSteps.length - 1 && <div className="roadmap-line" />}
                </div>
                <div className="roadmap-text">
                  <span className={`roadmap-title ${step.status}`}>{step.title}</span>
                  <span className={`roadmap-meta ${step.status}`}>{step.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Access */}
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">
              <Grid3X3 size={15} className="title-icon purple" /> Quick Access
            </span>
          </div>

          <div className="db-quick-grid">
            {quickAccessButtons.map((btn, i) => {
              const Icon = btn.icon;
              return (
                <button key={i} onClick={btn.action} className="quick-access-tile">
                  <Icon size={19} className="quick-icon" />
                  <span className="quick-label">{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Aegis Coach Card */}
        <div className="db-card db-coach-card">
          <div className="coach-card-header">
            <div className="coach-avatar-wrap">
              <Bot size={20} color="#fff" />
            </div>
            <div className="coach-header-text">
              <span className="coach-title">Aegis Coach</span>
              <span className="coach-desc">
                Your AI mentor for cybersecurity, academics and career growth.
              </span>
            </div>
          </div>

          {/* Neural lines SVG decoration */}
          <div className="coach-mesh-decoration">
            <svg width="120" height="70" viewBox="0 0 120 70" fill="none">
              <path d="M0 35 C30 10, 60 60, 120 20" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 3" opacity="0.35" />
              <path d="M0 45 C40 20, 80 50, 120 30" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />
              <path d="M0 25 C50 50, 70 10, 120 40" stroke="#a855f7" strokeWidth="1" opacity="0.25" />
            </svg>
          </div>

          <div className="coach-features-list">
            <div className="coach-feature-row">
              <span className="feature-icon-circle"><Play size={9} /></span>
              <span>Ask questions</span>
            </div>
            <div className="coach-feature-row">
              <span className="feature-icon-circle"><CalendarDays size={9} /></span>
              <span>Get study plans</span>
            </div>
            <div className="coach-feature-row">
              <span className="feature-icon-circle"><Shield size={9} /></span>
              <span>Practice with challenges</span>
            </div>
            <div className="coach-feature-row">
              <span className="feature-icon-circle"><TrendingUp size={9} /></span>
              <span>Track your progress</span>
            </div>
          </div>

          <button className="btn-coach-open" onClick={() => setIsCopilotOpen(true)}>
            Open Chat <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* ─── Bottom Chat Bar ────────────────────────────────────────────────── */}
      <div className="db-bottom-chat-bar">
        <div className="bottom-chat-pill" onClick={() => setIsCopilotOpen(true)}>
          <div className="chat-pill-icon">
            <AegisDeltaLogo size={20} glow={false} />
          </div>
          <input
            className="chat-pill-input"
            type="text"
            placeholder="Ask Aegis Coach anything... (Ctrl Enter)"
            readOnly
          />
          <kbd className="chat-pill-kbd">Ctrl Enter</kbd>
          <button className="chat-pill-send" aria-label="Send query">
            <Send size={13} />
          </button>
        </div>
      </div>

      {/* ─── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="db-page-footer">
        <span>Secure</span>
        <span className="footer-dot">•</span>
        <span>Focused</span>
        <span className="footer-dot">•</span>
        <span>Always Evolving</span>
      </footer>
    </div>
  );
}

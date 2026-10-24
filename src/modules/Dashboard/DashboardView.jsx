// DashboardView.jsx - Executive Academic & Cybersecurity Dashboard

import React from "react";
import { useApp } from "../../context/AppContext";
import { 
  calculateUniversityMetrics, 
  calculateSubjectGrade,
  computeStudyPriorities,
  OFFICIAL_DIVISOR
} from "../../utils/calculations";
import { calculateLevelFromXP, getCyberRankTitle } from "../../utils/xpEngine";
import { 
  GraduationCap, 
  Terminal, 
  Flame, 
  Calendar, 
  Play, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Shield,
  Layers,
  ChevronRight
} from "lucide-react";

export default function DashboardView() {
  const { 
    subjects = [], 
    timetableSlots = [], 
    ctfs = [], 
    career = {}, 
    streak = { currentDays: 0, longestDays: 0 }, 
    xp = { academicXP: 0, cyberXP: 0, totalXP: 0 }, 
    activityHeatmap = [],
    studySessions = [], 
    setIsStudyModalOpen,
    setActiveView 
  } = useApp();

  const universityMetrics = calculateUniversityMetrics(subjects, false);
  const priorities = computeStudyPriorities(subjects, timetableSlots);
  const topPriority = priorities[0];

  const cyberLevel = calculateLevelFromXP(xp.cyberXP, 70);
  const overallLevel = calculateLevelFromXP(xp.totalXP, 80);
  const cyberTitle = getCyberRankTitle(cyberLevel.level);

  // Today's schedule slots (Wednesday as active simulation baseline)
  const todaysSlots = timetableSlots.filter(s => s.day === "Wednesday");

  // Sum of focus study minutes today
  const todayStr = new Date().toISOString().split("T")[0];
  const studyMinutesToday = studySessions
    .filter(s => s.date && s.date.startsWith(todayStr))
    .reduce((acc, s) => acc + s.durationMin, 0);

  // PWN specialization
  const pwnCTFs = ctfs.filter(c => c.category && (c.category.includes("Binary") || c.category.includes("Pwn")));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1480px", margin: "0 auto", padding: "18px 24px" }}>
      
      {/* Top Header Bar: Concise Status & Direct Launch */}
      <div className="glass-panel" style={{
        padding: "14px 22px",
        background: "rgba(11, 15, 25, 0.75)",
        border: "1px solid var(--border-subtle)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "14px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" }}>
                Aegis Command
              </h1>
              <span className="badge badge-cyan" style={{ fontSize: "0.7rem", padding: "2px 8px" }}>
                Semester 1
              </span>
              <span className="badge badge-special" style={{ fontSize: "0.7rem", padding: "2px 8px" }}>
                Binary Exploitation
              </span>
            </div>
          </div>

          <div style={{ height: "24px", width: "1px", background: "var(--border-subtle)" }} />

          {/* Quick Metrics Bar */}
          <div style={{ display: "flex", alignItems: "center", gap: "18px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            <div>
              <span>Confirmed: </span>
              <strong className="mono" style={{ color: "#fff", fontWeight: 700 }}>
                {universityMetrics.currentConfirmedAverage.toFixed(2)}
              </strong>
              <span style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}> / 20</span>
            </div>
            <div>
              <span>Projected: </span>
              <strong className="mono" style={{ color: "var(--cyan-primary)", fontWeight: 700 }}>
                {universityMetrics.projectedAverage.toFixed(2)}
              </strong>
              <span style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}> / 20</span>
            </div>
            <div>
              <span>Divisor: </span>
              <strong className="mono" style={{ color: "#fff" }}>{OFFICIAL_DIVISOR}</strong>
            </div>
            <div>
              <span>Streak: </span>
              <strong className="mono" style={{ color: "var(--amber-warn)" }}>{streak.currentDays}d</strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button 
            onClick={() => setIsStudyModalOpen(true)}
            className="btn btn-primary"
            style={{ padding: "7px 16px", fontSize: "0.82rem" }}
          >
            <Play size={13} fill="currentColor" />
            <span>Focus Session</span>
          </button>
        </div>
      </div>

      {/* Main Command Center Grid: 3 Balanced Columns */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
        gap: "18px",
        alignItems: "start"
      }}>
        
        {/* ================= COLUMN 1: Schedule & Priority ================= */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          
          {/* 1. Today's Academic Schedule */}
          <div className="glass-panel" style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Calendar size={16} color="var(--cyan-primary)" />
                <h2 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#fff", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Today's Schedule
                </h2>
                <span className="badge" style={{ background: "rgba(255, 255, 255, 0.05)", color: "var(--text-muted)", fontSize: "0.68rem" }}>
                  Wednesday
                </span>
              </div>
              <button 
                onClick={() => setActiveView("timetable")}
                style={{ background: "transparent", border: "none", color: "var(--cyan-primary)", fontSize: "0.75rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px" }}
              >
                Timetable <ArrowRight size={12} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {todaysSlots.length === 0 ? (
                <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", padding: "12px 0" }}>
                  No classes scheduled for today.
                </div>
              ) : (
                todaysSlots.map(slot => {
                  const sub = subjects.find(s => s.id === slot.subjectId);
                  const isCours = slot.format === "COUR";
                  const isTD = slot.format === "TD";
                  const isTP = slot.format === "TP";
                  const isFree = slot.format === "FREE";

                  return (
                    <div
                      key={slot.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: isFree ? "rgba(255, 255, 255, 0.02)" : "rgba(255, 255, 255, 0.04)",
                        borderLeft: `3px solid ${isCours ? "var(--format-cours)" : isTD ? "var(--format-td)" : isTP ? "var(--format-tp)" : "var(--text-dim)"}`
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 600, color: isFree ? "var(--text-muted)" : "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {sub ? sub.name : slot.note || "Autonomous Block"}
                        </div>
                        <div className="mono" style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "2px" }}>
                          {slot.time} • {slot.room || "Room TBA"}
                        </div>
                      </div>

                      <div style={{ flexShrink: 0, marginLeft: "10px" }}>
                        {isCours && <span className="badge badge-cours" style={{ fontSize: "0.68rem" }}>Cours</span>}
                        {isTD && (
                          <span className="badge badge-td" style={{ fontSize: "0.68rem" }}>
                            TD {slot.tdCompleted ? "✓" : "Pending"}
                          </span>
                        )}
                        {isTP && (
                          <span className="badge badge-tp" style={{ fontSize: "0.68rem" }}>
                            TP {slot.tpCompleted ? "✓" : "Lab"}
                          </span>
                        )}
                        {isFree && <span className="badge" style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-dim)", fontSize: "0.68rem" }}>Focus</span>}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. Priority: Next Actionable Study Priority */}
          {topPriority && (
            <div className="glass-panel" style={{
              padding: "18px",
              border: "1px solid rgba(0, 242, 254, 0.2)",
              background: "rgba(11, 15, 25, 0.85)"
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <h2 style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--cyan-primary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Priority
                  </h2>
                </div>
                <span className="badge badge-special" style={{ fontSize: "0.68rem" }}>
                  Coeff {topPriority.subject.coefficient}x • {topPriority.subject.regime}
                </span>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff", marginBottom: "3px" }}>
                  {topPriority.subject.name}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", gap: "12px" }}>
                  <span>Code: <strong style={{ color: "#fff" }}>{topPriority.subject.code}</strong></span>
                  <span>Projected: <strong className="mono" style={{ color: "var(--cyan-primary)" }}>{topPriority.subjectMetrics.projected.toFixed(2)}/20</strong></span>
                </div>
              </div>

              {/* Factual reasons list */}
              <div style={{
                background: "rgba(0, 0, 0, 0.25)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "8px",
                padding: "10px 12px",
                marginBottom: "14px"
              }}>
                <ul style={{ paddingLeft: "16px", fontSize: "0.78rem", color: "var(--text-main)", display: "flex", flexDirection: "column", gap: "3px" }}>
                  {topPriority.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  onClick={() => setIsStudyModalOpen(true)}
                  className="btn btn-primary"
                  style={{ padding: "6px 14px", fontSize: "0.78rem" }}
                >
                  <Play size={12} fill="currentColor" />
                  <span>Start Focus</span>
                </button>

                <button
                  onClick={() => setActiveView("university")}
                  className="btn btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "0.75rem" }}
                >
                  <span>Engine Details</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>
          )}

        </div>

        {/* ================= COLUMN 2: Current University Subjects & Actual Grades ================= */}
        <div className="glass-panel" style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <GraduationCap size={17} color="var(--cyan-primary)" />
                <h2 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#fff", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  University Modules & Grades
                </h2>
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "2px" }}>
                12 Modules Tracked • Official Divisor: {OFFICIAL_DIVISOR}
              </div>
            </div>

            <button 
              onClick={() => setActiveView("university")}
              style={{ background: "transparent", border: "none", color: "var(--cyan-primary)", fontSize: "0.75rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px" }}
            >
              Full View <ArrowRight size={12} />
            </button>
          </div>

          {/* Compact 12-Subject Table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-dim)", textAlign: "left" }}>
                  <th style={{ padding: "6px 8px", fontWeight: 600 }}>Module</th>
                  <th style={{ padding: "6px 8px", fontWeight: 600, textAlign: "center" }}>Coeff</th>
                  <th style={{ padding: "6px 8px", fontWeight: 600, textAlign: "center" }}>Regime</th>
                  <th style={{ padding: "6px 8px", fontWeight: 600, textAlign: "right" }}>Confirmed</th>
                  <th style={{ padding: "6px 8px", fontWeight: 600, textAlign: "right" }}>Projected</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(sub => {
                  const grade = calculateSubjectGrade(sub, false);
                  const hasAnyConfirmed = grade.hasCC || grade.hasExam || (sub.confirmedGrades && (sub.confirmedGrades.ds1 !== null || sub.confirmedGrades.ds2 !== null));

                  return (
                    <tr 
                      key={sub.id} 
                      onClick={() => setActiveView("university")}
                      style={{ 
                        borderBottom: "1px solid rgba(255, 255, 255, 0.03)", 
                        cursor: "pointer",
                        transition: "background 0.15s"
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "7px 8px" }}>
                        <div style={{ fontWeight: 600, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "160px" }}>
                          {sub.name}
                        </div>
                        <div className="mono" style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>
                          {sub.code}
                        </div>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "center" }}>
                        <span className="mono" style={{ fontWeight: 600, color: sub.coefficient >= 1.5 ? "var(--cyan-primary)" : "var(--text-muted)" }}>
                          {sub.coefficient}x
                        </span>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "center" }}>
                        <span style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>
                          {sub.regime}
                        </span>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "right" }}>
                        {hasAnyConfirmed ? (
                          <span className="mono" style={{ fontWeight: 600, color: "#fff" }}>
                            {grade.currentConfirmed.toFixed(2)}
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-dim)", fontSize: "0.72rem" }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "right" }}>
                        <span className="mono" style={{ fontWeight: 600, color: "var(--cyan-primary)" }}>
                          {grade.projected.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer Summary */}
          <div style={{
            marginTop: "12px",
            paddingTop: "10px",
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.75rem",
            color: "var(--text-muted)"
          }}>
            <span>Confirmed: <strong className="mono" style={{ color: "#fff" }}>{universityMetrics.currentConfirmedAverage.toFixed(2)}</strong></span>
            <span>Projected: <strong className="mono" style={{ color: "var(--cyan-primary)" }}>{universityMetrics.projectedAverage.toFixed(2)}</strong></span>
            <span>Divisor: <strong className="mono" style={{ color: "#fff" }}>{OFFICIAL_DIVISOR}</strong></span>
          </div>
        </div>

        {/* ================= COLUMN 3: Cybersecurity Progression & Activity Heatmap ================= */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          
          {/* 3. Cybersecurity Progression */}
          <div className="glass-panel" style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Terminal size={16} color="var(--purple-special)" />
                <h2 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#fff", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Cybersecurity
                </h2>
              </div>
              <button 
                onClick={() => setActiveView("cyber")}
                style={{ background: "transparent", border: "none", color: "#c084fc", fontSize: "0.75rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px" }}
              >
                Portfolio <ArrowRight size={12} />
              </button>
            </div>

            {/* Specialization & Level Banner */}
            <div style={{
              background: "rgba(168, 85, 247, 0.08)",
              border: "1px solid rgba(168, 85, 247, 0.2)",
              borderRadius: "8px",
              padding: "12px",
              marginBottom: "12px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "#c084fc" }}>
                    Specialization Track
                  </div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff" }}>
                    Binary Exploitation (PWN)
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="mono" style={{ fontSize: "0.85rem", fontWeight: 700, color: "#c084fc" }}>
                    Lvl {cyberLevel.level}
                  </span>
                  <div style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>
                    {cyberTitle}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "3px" }}>
                  <span>XP Progress</span>
                  <span className="mono">{cyberLevel.progressPercent}%</span>
                </div>
                <div className="progress-container" style={{ height: "6px" }}>
                  <div className="progress-fill progress-purple" style={{ width: `${cyberLevel.progressPercent}%` }} />
                </div>
              </div>
            </div>

            {/* Technical Highlights */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "8px 10px", borderRadius: "6px" }}>
                <div style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>Rooted Machines</div>
                <div className="mono" style={{ fontSize: "1rem", fontWeight: 700, color: "#fff", marginTop: "2px" }}>
                  {ctfs.length}
                </div>
              </div>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "8px 10px", borderRadius: "6px" }}>
                <div style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>Cyber XP</div>
                <div className="mono" style={{ fontSize: "1rem", fontWeight: 700, color: "#c084fc", marginTop: "2px" }}>
                  {xp.cyberXP}
                </div>
              </div>
            </div>

            {/* Core Competencies Quick List */}
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: "4px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>• x86_64 Stack Overflows & ROP</span>
                <span className="badge" style={{ background: "rgba(255,255,255,0.05)", fontSize: "0.65rem" }}>Core</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>• GDB (GEF) & pwntools</span>
                <span className="badge" style={{ background: "rgba(255,255,255,0.05)", fontSize: "0.65rem" }}>Tooling</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>• Linux Virtual Memory & ASLR/NX</span>
                <span className="badge" style={{ background: "rgba(255,255,255,0.05)", fontSize: "0.65rem" }}>Internals</span>
              </div>
            </div>
          </div>

          {/* 4. Compact Activity Overview */}
          <div className="glass-panel" style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Flame size={16} color="var(--amber-warn)" />
                <h2 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#fff", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Activity
                </h2>
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                Streak: <strong className="mono" style={{ color: "var(--amber-warn)" }}>{streak.currentDays}d</strong>
              </div>
            </div>

            {/* Compact Activity Heatmap Squares */}
            <div style={{
              display: "flex",
              gap: "3px",
              overflowX: "auto",
              paddingBottom: "6px"
            }}>
              {activityHeatmap.slice(-42).map((item, idx) => {
                const count = item.count;
                const bg = count === 0 
                  ? "rgba(255, 255, 255, 0.05)"
                  : count === 1 
                  ? "rgba(16, 185, 129, 0.3)"
                  : count === 2 
                  ? "rgba(16, 185, 129, 0.55)"
                  : count === 3 
                  ? "rgba(16, 185, 129, 0.8)"
                  : "#10b981";

                return (
                  <div
                    key={idx}
                    title={`${item.date}: ${count} activity events`}
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "2px",
                      background: bg,
                      flexShrink: 0
                    }}
                  />
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px", fontSize: "0.72rem", color: "var(--text-dim)" }}>
              <span>Studied Today: <strong className="mono" style={{ color: "#fff" }}>{Math.floor(studyMinutesToday / 60)}h {studyMinutesToday % 60}m</strong></span>
              <span>Longest: <strong className="mono" style={{ color: "#fff" }}>{streak.longestDays}d</strong></span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

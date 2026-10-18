// DashboardView.jsx - Mission Control & Unified Executive Summary

import React from "react";
import { useApp } from "../../context/AppContext";
import { 
  calculateUniversityMetrics, 
  computeStudyPriorities 
} from "../../utils/calculations";
import { calculateLevelFromXP, getCyberRankTitle } from "../../utils/xpEngine";
import { 
  Flame, 
  GraduationCap, 
  Terminal, 
  Briefcase, 
  TrendingUp, 
  AlertTriangle, 
  ArrowRight, 
  Play, 
  CheckCircle,
  Calendar,
  Sparkles,
  ShieldAlert
} from "lucide-react";

export default function DashboardView() {
  const { 
    subjects, 
    timetableSlots, 
    ctfs, 
    career, 
    streak, 
    xp, 
    activityHeatmap,
    studySessions, 
    setIsStudyModalOpen,
    setActiveView 
  } = useApp();

  const universityMetrics = calculateUniversityMetrics(subjects, false);
  const priorities = computeStudyPriorities(subjects, timetableSlots);
  const topPriority = priorities[0];

  const cyberLevel = calculateLevelFromXP(xp.cyberXP, 70);
  const overallLevel = calculateLevelFromXP(xp.totalXP, 80);
  const cyberTitle = getCyberRankTitle(cyberLevel.level);

  // Today's schedule (Wednesday slots simulation)
  const todaysSlots = timetableSlots.filter(s => s.day === "Wednesday");

  // Sum of focus study minutes today
  const todayStr = new Date().toISOString().split("T")[0];
  const studyMinutesToday = studySessions
    .filter(s => s.date && s.date.startsWith(todayStr))
    .reduce((acc, s) => acc + s.durationMin, 0);

  // Binary Exploitation Specialization mastery
  const pwnSubject = subjects.find(s => s.id === "poo"); // Low-level systems link
  const pwnCTFs = ctfs.filter(c => c.category && (c.category.includes("Binary") || c.category.includes("Pwn")));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Top Banner: Primary Status & Fast Insight */}
      <div className="glass-panel" style={{
        padding: "20px 28px",
        background: "linear-gradient(135deg, rgba(17, 24, 39, 0.85) 0%, rgba(15, 30, 55, 0.85) 100%)",
        border: "1px solid rgba(0, 242, 254, 0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "20px"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#fff" }}>
              Welcome back, Commander
            </span>
            <span className="badge badge-cyan">2026/27 Academic Year</span>
            <span className="badge badge-special">Binary Exploitation Track ⭐</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            University Target: <strong style={{ color: "#fff" }}>15.00/20</strong> • 
            Status: <strong style={{ color: universityMetrics.currentConfirmedAverage > 0 ? (universityMetrics.projectedAverage >= 15 ? "var(--emerald-academic)" : "var(--amber-warn)") : "var(--cyan-primary)" }}>
              {universityMetrics.currentConfirmedAverage > 0 ? (universityMetrics.projectedAverage >= 15 ? "Target Secured (On Track)" : "Action Required") : "Year Commencing (Awaiting First Grades)"}
            </strong> • Long-Term Employability: <strong style={{ color: "var(--cyan-primary)" }}>Active</strong>
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button 
            onClick={() => setIsStudyModalOpen(true)}
            className="btn btn-primary"
            style={{ padding: "10px 20px" }}
          >
            <Play size={16} fill="currentColor" />
            <span>START FOCUS SESSION</span>
          </button>
        </div>
      </div>

      {/* Hero Stat Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "18px"
      }}>
        {/* Stat 1: University Average */}
        <div className="glass-panel" style={{ padding: "20px", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                University Average
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "#fff" }}>
                  {universityMetrics.projectedAverage.toFixed(2)}
                </span>
                <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>/ 20</span>
              </div>
            </div>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "rgba(16, 185, 129, 0.15)",
              color: "var(--emerald-academic)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <GraduationCap size={22} />
            </div>
          </div>

          <div style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "4px" }}>
              <span>Target: 15.00/20</span>
              <span className="mono">{universityMetrics.progressPercent}%</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-fill progress-emerald" 
                style={{ width: `${Math.min(100, universityMetrics.progressPercent)}%` }} 
              />
            </div>
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "flex", justifyContent: "space-between" }}>
            <span>Confirmed: <strong className="mono" style={{ color: "#fff" }}>{universityMetrics.currentConfirmedAverage.toFixed(2)}</strong></span>
            <span>Divisor: <strong className="mono" style={{ color: "var(--cyan-primary)" }}>15.5</strong></span>
          </div>
        </div>

        {/* Stat 2: Cyber Level & Pwn */}
        <div className="glass-panel" style={{ padding: "20px", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                Cybersecurity Rank
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "var(--purple-special)" }}>
                  Lvl {cyberLevel.level}
                </span>
                <span style={{ fontSize: "0.85rem", color: "#c084fc", fontWeight: 600 }}>{cyberTitle}</span>
              </div>
            </div>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "rgba(168, 85, 247, 0.15)",
              color: "var(--purple-special)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <Terminal size={22} />
            </div>
          </div>

          <div style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "4px" }}>
              <span>Specialization: Binary Exploitation</span>
              <span className="mono">{pwnCTFs.length} Pwn Rooted</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-fill progress-purple" 
                style={{ width: `${cyberLevel.progressPercent}%` }} 
              />
            </div>
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "flex", justifyContent: "space-between" }}>
            <span>Total CTFs: <strong className="mono" style={{ color: "#fff" }}>{ctfs.length}</strong></span>
            <span>Cyber XP: <strong className="mono" style={{ color: "#c084fc" }}>{xp.cyberXP}</strong></span>
          </div>
        </div>

        {/* Stat 3: Daily Streak & Focus */}
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                Daily Focus Streak
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "#f59e0b" }}>
                  {streak.currentDays}
                </span>
                <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Days 🔥</span>
              </div>
            </div>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "rgba(245, 158, 11, 0.15)",
              color: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <Flame size={22} />
            </div>
          </div>

          <div style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "4px" }}>
              <span>Studied Today</span>
              <span className="mono">{Math.floor(studyMinutesToday / 60)}h {studyMinutesToday % 60}m</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-fill progress-amber" 
                style={{ width: `${Math.min(100, (studyMinutesToday / 120) * 100)}%` }} 
              />
            </div>
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", display: "flex", justifyContent: "space-between" }}>
            <span>Longest Streak: <strong className="mono" style={{ color: "#fff" }}>{streak.longestDays}d</strong></span>
            <span>Overall Lvl: <strong className="mono" style={{ color: "var(--cyan-primary)" }}>{overallLevel.level}</strong></span>
          </div>
        </div>

        {/* Stat 4: Career Readiness */}
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                Career & Employability
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "var(--cyan-primary)" }}>
                  {Math.round((career.linkedIn.readiness + career.cv.readiness) / 2)}%
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Readiness</span>
              </div>
            </div>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "rgba(0, 242, 254, 0.15)",
              color: "var(--cyan-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <Briefcase size={22} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem" }}>
              <span style={{ color: "var(--text-muted)" }}>LinkedIn Profile</span>
              <span className="mono" style={{ color: "#fff" }}>{career.linkedIn.readiness}%</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem" }}>
              <span style={{ color: "var(--text-muted)" }}>CV / Portfolio</span>
              <span className="mono" style={{ color: "#fff" }}>{career.cv.readiness}%</span>
            </div>
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>
            Graduation target: Employed on day 1
          </div>
        </div>
      </div>

      {/* Middle Row: Priority Heuristic ("What should I study right now?") & Today's Timetable */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
        gap: "20px"
      }}>
        {/* Next Priority Hero Card */}
        {topPriority && (
          <div className="glass-panel" style={{
            padding: "24px",
            border: "1px solid rgba(244, 63, 94, 0.35)",
            background: "linear-gradient(135deg, rgba(20, 24, 40, 0.9) 0%, rgba(35, 18, 30, 0.85) 100%)",
            position: "relative"
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "1.2rem" }}>🔥</span>
                <span style={{ fontSize: "0.85rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#fb7185" }}>
                  STRATEGIC PRIORITY #1: WHAT TO STUDY NOW
                </span>
              </div>
              <span className="badge badge-special">Coeff {topPriority.subject.coefficient}</span>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#fff", marginBottom: "4px" }}>
                {topPriority.subject.name}
              </h3>
              <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", display: "flex", gap: "12px", alignItems: "center" }}>
                <span>Regime: <strong style={{ color: "#fff" }}>{topPriority.subject.regime}</strong></span>
                <span>Current Projected: <strong className="mono" style={{ color: topPriority.subjectMetrics.projected < 15 ? "#fb7185" : "var(--emerald-academic)" }}>
                  {topPriority.subjectMetrics.projected}/20
                </strong></span>
              </div>
            </div>

            {/* Why This Matters */}
            <div style={{
              background: "rgba(0, 0, 0, 0.3)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "18px"
            }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px" }}>
                Intelligence Engine Heuristic:
              </div>
              <ul style={{ paddingLeft: "18px", fontSize: "0.82rem", color: "var(--text-main)", display: "flex", flexDirection: "column", gap: "4px" }}>
                {topPriority.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                onClick={() => setIsStudyModalOpen(true)}
                className="btn btn-primary"
                style={{ padding: "8px 18px", fontSize: "0.85rem" }}
              >
                <Play size={14} fill="currentColor" />
                <span>Study {topPriority.subject.code} Now</span>
              </button>

              <button
                onClick={() => setActiveView("university")}
                className="btn btn-secondary"
                style={{ fontSize: "0.82rem" }}
              >
                <span>View All 12 Subjects</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Today's Timetable Schedule */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Calendar size={18} color="var(--cyan-primary)" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                Today's Schedule (Wednesday)
              </h3>
            </div>
            <button 
              onClick={() => setActiveView("timetable")}
              style={{ background: "transparent", border: "none", color: "var(--cyan-primary)", fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
            >
              Full Week <ArrowRight size={12} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {todaysSlots.map(slot => {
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
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: isFree ? "rgba(255, 255, 255, 0.02)" : "rgba(255, 255, 255, 0.05)",
                    borderLeft: `3px solid ${isCours ? "var(--format-cours)" : isTD ? "var(--format-td)" : isTP ? "var(--format-tp)" : "var(--text-dim)"}`
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 600, color: isFree ? "var(--text-muted)" : "#fff" }}>
                      {sub ? sub.name : slot.note || "Focus / Free Window"}
                    </div>
                    <div className="mono" style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      {slot.time} • {slot.room || "Autonomous"}
                    </div>
                  </div>

                  <div>
                    {isCours && <span className="badge badge-cours">Cours</span>}
                    {isTD && (
                      <span className="badge badge-td">
                        TD {slot.tdCompleted ? "✓ Done" : "⚠ Pending"}
                      </span>
                    )}
                    {isTP && (
                      <span className="badge badge-tp">
                        TP {slot.tpCompleted ? "✓ Done" : "⚠ Lab"}
                      </span>
                    )}
                    {isFree && <span className="badge" style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-dim)" }}>Focus</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: GitHub-style Activity Heatmap & Recent CTFs */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <TrendingUp size={18} color="var(--emerald-academic)" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                Consistency Matrix (GitHub-Style Contribution Graph)
              </h3>
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Daily proof of work: study sessions, TD sheet completions, CTF roots, and writeups
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.72rem", color: "var(--text-muted)" }}>
            <span>Less</span>
            <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "rgba(255, 255, 255, 0.05)" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "rgba(16, 185, 129, 0.3)" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "rgba(16, 185, 129, 0.6)" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#10b981" }} />
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div style={{
          display: "flex",
          gap: "4px",
          overflowX: "auto",
          paddingBottom: "8px"
        }}>
          {activityHeatmap.map((item, idx) => {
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
                  width: "12px",
                  height: "12px",
                  borderRadius: "2px",
                  background: bg,
                  flexShrink: 0,
                  transition: "transform 0.1s"
                }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.3)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1.0)"}
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}

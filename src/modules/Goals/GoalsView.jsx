// GoalsView.jsx - Multi-tier Goal System, Streaks, and Milestone Achievements

import React from "react";
import { useApp } from "../../context/AppContext";
import { 
  Target, 
  Flame, 
  CheckCircle, 
  Award, 
  ShieldCheck, 
  Sparkles,
  Zap,
  TrendingUp
} from "lucide-react";
import confetti from "canvas-confetti";

export default function GoalsView() {
  const { goals, toggleGoal, streak, xp, achievements } = useApp();

  const handleToggle = (tier, goalId) => {
    toggleGoal(tier, goalId);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Top Banner */}
      <div className="glass-panel" style={{
        padding: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
        background: "linear-gradient(135deg, rgba(20, 24, 40, 0.9) 0%, rgba(40, 25, 15, 0.85) 100%)",
        border: "1px solid rgba(245, 158, 11, 0.3)"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <Flame size={28} color="#f59e0b" fill="#f59e0b" />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              Goals, Streaks & Achievement Vault
            </h1>
            <span className="badge badge-special">Multi-Tier Motivation</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Current Focus Streak: <strong className="mono" style={{ color: "#fbbf24" }}>{streak.currentDays} Consecutive Days</strong> • 
            All-Time High: <strong className="mono" style={{ color: "#fff" }}>{streak.longestDays} Days</strong>
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Total System XP</div>
            <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--cyan-primary)" }}>
              {xp.totalXP} XP
            </div>
          </div>
        </div>
      </div>

      {/* 4-Tier Goals Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "20px"
      }}>
        {/* Tier 1: Daily Goals */}
        <div className="glass-panel" style={{ padding: "22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.1rem" }}>⚡</span>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                Daily Sprints
              </h3>
            </div>
            <span className="badge badge-cyan">Resets Daily</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {goals.daily.map(g => (
              <div
                key={g.id}
                onClick={() => handleToggle("daily", g.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: g.completed ? "rgba(16, 185, 129, 0.12)" : "rgba(255, 255, 255, 0.03)",
                  border: g.completed ? "1px solid var(--emerald-academic)" : "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  transition: "all 0.15s"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    border: g.completed ? "none" : "2px solid var(--border-subtle)",
                    background: g.completed ? "var(--emerald-academic)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#070a12"
                  }}>
                    {g.completed && <CheckCircle size={14} fill="#070a12" stroke="#10b981" />}
                  </div>
                  <span style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: g.completed ? "var(--text-muted)" : "#fff",
                    textDecoration: g.completed ? "line-through" : "none"
                  }}>
                    {g.title}
                  </span>
                </div>
                <span className="badge" style={{ background: "rgba(0, 242, 254, 0.1)", color: "var(--cyan-primary)", fontSize: "0.68rem" }}>
                  +{g.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 2: Weekly Milestones */}
        <div className="glass-panel" style={{ padding: "22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.1rem" }}>🎯</span>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                Weekly Milestones
              </h3>
            </div>
            <span className="badge badge-special">Tactical</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {goals.weekly.map(g => (
              <div
                key={g.id}
                onClick={() => handleToggle("weekly", g.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: g.completed ? "rgba(168, 85, 247, 0.15)" : "rgba(255, 255, 255, 0.03)",
                  border: g.completed ? "1px solid var(--purple-special)" : "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  transition: "all 0.15s"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    border: g.completed ? "none" : "2px solid var(--border-subtle)",
                    background: g.completed ? "var(--purple-special)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff"
                  }}>
                    {g.completed && <CheckCircle size={14} fill="#070a12" stroke="#a855f7" />}
                  </div>
                  <span style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: g.completed ? "var(--text-muted)" : "#fff",
                    textDecoration: g.completed ? "line-through" : "none"
                  }}>
                    {g.title}
                  </span>
                </div>
                <span className="badge" style={{ background: "rgba(168, 85, 247, 0.15)", color: "#c084fc", fontSize: "0.68rem" }}>
                  +{g.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 3: Semester Objectives */}
        <div className="glass-panel" style={{ padding: "22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.1rem" }}>🏛️</span>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
                Semester Horizon
              </h3>
            </div>
            <span className="badge badge-cours">Strategic</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {goals.semester.map(g => (
              <div
                key={g.id}
                onClick={() => handleToggle("semester", g.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: g.completed ? "rgba(16, 185, 129, 0.12)" : "rgba(255, 255, 255, 0.03)",
                  border: g.completed ? "1px solid var(--emerald-academic)" : "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    border: g.completed ? "none" : "2px solid var(--border-subtle)",
                    background: g.completed ? "var(--emerald-academic)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    {g.completed && <CheckCircle size={14} fill="#070a12" stroke="#10b981" />}
                  </div>
                  <span style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: g.completed ? "var(--text-muted)" : "#fff",
                    textDecoration: g.completed ? "line-through" : "none"
                  }}>
                    {g.title}
                  </span>
                </div>
                <span className="badge" style={{ background: "rgba(16, 185, 129, 0.15)", color: "var(--emerald-academic)", fontSize: "0.68rem" }}>
                  +{g.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 4: Long-Term Vision */}
        <div className="glass-panel" style={{ padding: "22px", border: "1px solid rgba(0, 242, 254, 0.3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.1rem" }}>🌟</span>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--cyan-primary)" }}>
                Long-Term Vision
              </h3>
            </div>
            <span className="badge badge-special">Lifetime OS</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {goals.longTerm.map(g => (
              <div
                key={g.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: "rgba(0, 242, 254, 0.04)",
                  border: "1px solid rgba(0, 242, 254, 0.15)",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}
              >
                <Sparkles size={16} color="var(--cyan-primary)" />
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>
                  {g.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Showcase */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
          <Award size={22} color="var(--cyan-primary)" />
          <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
            Milestone Achievement Badges
          </h3>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "14px"
        }}>
          {achievements.map(ach => (
            <div
              key={ach.id}
              style={{
                padding: "14px 18px",
                borderRadius: "12px",
                background: ach.unlocked ? "rgba(255, 255, 255, 0.04)" : "rgba(255, 255, 255, 0.01)",
                border: ach.unlocked ? "1px solid rgba(0, 242, 254, 0.3)" : "1px solid rgba(255, 255, 255, 0.05)",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                opacity: ach.unlocked ? 1 : 0.5
              }}
            >
              <div style={{
                width: "42px",
                height: "42px",
                borderRadius: "12px",
                background: ach.unlocked ? "rgba(0, 242, 254, 0.15)" : "rgba(255, 255, 255, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: ach.unlocked ? "var(--cyan-primary)" : "var(--text-dim)",
                flexShrink: 0
              }}>
                <Award size={22} />
              </div>

              <div>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: ach.unlocked ? "#fff" : "var(--text-muted)" }}>
                  {ach.title}
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "2px" }}>
                  {ach.description}
                </div>
                {ach.unlocked && (
                  <div style={{ fontSize: "0.68rem", color: "var(--emerald-academic)", marginTop: "4px" }}>
                    ✓ Unlocked ({ach.unlockedAt})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

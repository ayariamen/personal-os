// CyberProgressionView.jsx - Long-term Cybersecurity Progression, Skill Tree & CTF Tracker

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { calculateLevelFromXP, getCyberRankTitle } from "../../utils/xpEngine";
import { 
  Terminal, 
  Zap, 
  Flag, 
  Plus, 
  ExternalLink, 
  Code, 
  Cpu, 
  ShieldCheck, 
  Award, 
  Search, 
  CheckCircle, 
  X,
  Play
} from "lucide-react";

export default function CyberProgressionView() {
  const { 
    cyberSkills, 
    setCyberSkills, 
    ctfs, 
    addCtf, 
    xp, 
    setIsStudyModalOpen,
    setActiveView 
  } = useApp();

  const [activeTab, setActiveTab] = useState("skilltree"); // 'skilltree' | 'ctfs' | 'club'
  const [selectedSkillNode, setSelectedSkillNode] = useState(null);
  const [showAddCtfModal, setShowAddCtfModal] = useState(false);

  // New CTF form state
  const [newCtf, setNewCtf] = useState({
    name: "",
    platform: "Hack The Box",
    category: "Binary Exploitation",
    difficulty: "Medium",
    timeSpentMin: 120,
    skillsPracticed: "Stack Overflow, pwntools, GDB",
    keyLearnings: "",
    flag: ""
  });

  const cyberLevel = calculateLevelFromXP(xp.cyberXP, 70);
  const rankTitle = getCyberRankTitle(cyberLevel.level);

  // Filter specialization nodes (Binary Exploitation)
  const pwnCategory = cyberSkills.find(c => c.isSpecialization || c.id === "pwn");
  const pwnCTFs = ctfs.filter(c => c.category.includes("Binary") || c.category.includes("Pwn"));
  const totalPracticeHours = (ctfs.reduce((acc, c) => acc + (c.timeSpentMin || 0), 0) / 60).toFixed(1);

  const handleUpdateMastery = (skillId, childId, newMastery) => {
    setCyberSkills(prev => prev.map(cat => {
      if (cat.id !== skillId) return cat;
      const updatedChildren = cat.children.map(child => {
        if (child.id !== childId) return child;
        const val = Math.max(0, Math.min(100, parseInt(newMastery) || 0));
        return {
          ...child,
          mastery: val,
          status: val >= 80 ? "mastered" : val >= 50 ? "developing" : "weak"
        };
      });
      // Recalculate category progress
      const avg = Math.round(updatedChildren.reduce((a, b) => a + b.mastery, 0) / updatedChildren.length);
      return { ...cat, progress: avg, children: updatedChildren };
    }));
  };

  const handleSubmitCtf = (e) => {
    e.preventDefault();
    if (!newCtf.name) return;
    addCtf({
      ...newCtf,
      skillsPracticed: newCtf.skillsPracticed.split(",").map(s => s.trim()).filter(Boolean),
      status: "Conquered"
    });
    setShowAddCtfModal(false);
    setNewCtf({
      name: "",
      platform: "Hack The Box",
      category: "Binary Exploitation",
      difficulty: "Medium",
      timeSpentMin: 120,
      skillsPracticed: "Stack Overflow, pwntools, GDB",
      keyLearnings: "",
      flag: ""
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Top Banner: Cyber Command & Binary Exploitation Spotlight */}
      <div className="glass-panel" style={{
        padding: "24px 28px",
        background: "linear-gradient(135deg, rgba(20, 16, 38, 0.95) 0%, rgba(35, 20, 65, 0.9) 100%)",
        border: "1px solid rgba(168, 85, 247, 0.3)",
        boxShadow: "0 10px 40px rgba(168, 85, 247, 0.15)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "20px"
      }}>
        <div style={{ maxWidth: "700px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <div style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff"
            }}>
              <Terminal size={20} />
            </div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              Cybersecurity & Binary Exploitation Engine
            </h1>
            <span className="badge badge-special">Core Specialization ⭐</span>
          </div>

          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
            Progressive mastery engineered alongside university. Specializing in low-level memory corruption, 
            ELF binary analysis, and ROP exploitation so you graduate as an elite, market-ready offensive engineer.
          </p>
        </div>

        {/* Quick Cyber Actions */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setShowAddCtfModal(true)}
            className="btn btn-cyber"
            style={{ padding: "10px 18px" }}
          >
            <Flag size={15} />
            <span>+ Log Conquered CTF</span>
          </button>
          <button
            onClick={() => setIsStudyModalOpen(true)}
            className="btn btn-secondary"
            style={{ padding: "10px 18px" }}
          >
            <Play size={15} />
            <span>Cyber Focus Lab</span>
          </button>
        </div>
      </div>

      {/* Level & Specialization KPI Bar */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "18px"
      }}>
        {/* Card 1: Cyber Level */}
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
                Cybersecurity Standing
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "var(--purple-special)" }}>
                  Level {cyberLevel.level}
                </span>
              </div>
              <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#fff", marginTop: "2px" }}>
                {rankTitle}
              </div>
            </div>
            <Zap size={24} color="var(--purple-special)" />
          </div>

          <div style={{ marginBottom: "6px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "4px" }}>
              <span>XP to Level {cyberLevel.level + 1}</span>
              <span className="mono">{cyberLevel.xpInCurrentLevel} / {cyberLevel.xpNeededForNext} XP</span>
            </div>
            <div className="progress-container">
              <div className="progress-fill progress-purple" style={{ width: `${cyberLevel.progressPercent}%` }} />
            </div>
          </div>
        </div>

        {/* Card 2: Binary Exploitation Specialization */}
        <div className="glass-panel" style={{ padding: "20px", border: "1px solid rgba(168, 85, 247, 0.3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "#c084fc" }}>
                Specialization Mastery
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "#fff" }}>
                  {pwnCategory?.progress || 58}%
                </span>
                <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Binary Exploitation</span>
              </div>
            </div>
            <Cpu size={24} color="#c084fc" />
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
            <span>Stack / ROP / Format Strings</span>
            <span style={{ color: "var(--emerald-academic)", fontWeight: 600 }}>Active Track</span>
          </div>
        </div>

        {/* Card 3: CTFs Conquered */}
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
                CTFs Conquered
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
                <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: "#00f2fe" }}>
                  {ctfs.length}
                </span>
                <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Boxes / Challenges</span>
              </div>
            </div>
            <Flag size={24} color="#00f2fe" />
          </div>

          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
            <span>{pwnCTFs.length} Pwn Challenges</span>
            <span className="mono" style={{ color: "#fff" }}>{totalPracticeHours} Practice Hours</span>
          </div>
        </div>
      </div>

      {/* Tabs: Skill Tree vs CTF Log vs Club */}
      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "8px" }}>
        {[
          { id: "skilltree", label: "🌳 Cybersecurity Skill Tree" },
          { id: "ctfs", label: `🏁 CTF Challenge Log (${ctfs.length})` },
          { id: "club", label: "🛡️ Cyber Club & Competitions" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 16px",
              borderRadius: "10px",
              fontSize: "0.85rem",
              fontWeight: activeTab === tab.id ? 700 : 500,
              background: activeTab === tab.id ? "rgba(168, 85, 247, 0.15)" : "transparent",
              border: activeTab === tab.id ? "1px solid var(--purple-special)" : "1px solid transparent",
              color: activeTab === tab.id ? "#fff" : "var(--text-muted)",
              cursor: "pointer"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Skill Tree View */}
      {activeTab === "skilltree" && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "18px"
        }}>
          {cyberSkills.map(category => {
            const isPwn = category.isSpecialization || category.id === "pwn";
            return (
              <div 
                key={category.id} 
                className="glass-panel" 
                style={{
                  padding: "20px",
                  border: isPwn ? "1px solid rgba(168, 85, 247, 0.4)" : "1px solid var(--border-subtle)",
                  background: isPwn ? "linear-gradient(135deg, rgba(25, 20, 45, 0.9) 0%, rgba(17, 24, 39, 0.9) 100%)" : "var(--bg-surface)"
                }}
              >
                {/* Category Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ fontWeight: 800, fontSize: "1rem", color: isPwn ? "#c084fc" : "#fff" }}>
                      {category.title}
                    </div>
                  </div>
                  <span className="mono" style={{ fontWeight: 700, fontSize: "0.85rem", color: isPwn ? "#c084fc" : "var(--cyan-primary)" }}>
                    {category.progress}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="progress-container" style={{ marginBottom: "16px" }}>
                  <div 
                    className={`progress-fill ${isPwn ? "progress-purple" : "progress-cyan"}`} 
                    style={{ width: `${category.progress}%` }} 
                  />
                </div>

                {/* Child Nodes */}
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {category.children.map(child => (
                    <div
                      key={child.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid rgba(255, 255, 255, 0.05)"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#fff" }}>
                          {child.title}
                        </span>
                        <span className="mono" style={{ fontSize: "0.75rem", color: child.mastery >= 75 ? "var(--emerald-academic)" : "var(--amber-warn)" }}>
                          {child.mastery}%
                        </span>
                      </div>

                      {/* Mastery Adjuster Slider */}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={child.mastery}
                          onChange={e => handleUpdateMastery(category.id, child.id, e.target.value)}
                          style={{
                            flex: 1,
                            accentColor: isPwn ? "var(--purple-special)" : "var(--cyan-primary)",
                            cursor: "pointer"
                          }}
                        />
                        <span style={{ fontSize: "0.68rem", color: "var(--text-dim)", minWidth: "40px" }}>
                          {child.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CTF Challenge Tracker */}
      {activeTab === "ctfs" && (
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
                Permanent CTF & Vulnerability Lab Log
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Track every challenge, skills learned, and write-ups for your professional portfolio
              </p>
            </div>
            <button
              onClick={() => setShowAddCtfModal(true)}
              className="btn btn-cyber"
              style={{ fontSize: "0.8rem", padding: "8px 14px" }}
            >
              <Plus size={14} />
              <span>Add CTF</span>
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {ctfs.map(c => (
              <div
                key={c.id}
                style={{
                  padding: "16px 20px",
                  borderRadius: "12px",
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid var(--border-subtle)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: "14px"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{c.name}</span>
                    <span className="badge badge-special" style={{ fontSize: "0.68rem" }}>{c.platform}</span>
                    <span className="badge badge-cyan" style={{ fontSize: "0.68rem" }}>{c.difficulty}</span>
                    {c.status === "Conquered" && (
                      <span className="badge badge-td" style={{ fontSize: "0.68rem" }}>✓ Conquered</span>
                    )}
                  </div>

                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "8px" }}>
                    Category: <strong style={{ color: "#c084fc" }}>{c.category}</strong> • Time: <strong className="mono" style={{ color: "#fff" }}>{c.timeSpentMin} mins</strong> • Date: {c.date}
                  </div>

                  {c.keyLearnings && (
                    <div style={{ fontSize: "0.82rem", color: "var(--text-main)", marginBottom: "8px" }}>
                      💡 <em>{c.keyLearnings}</em>
                    </div>
                  )}

                  {/* Skills tags */}
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {(c.skillsPracticed || []).map((sk, idx) => (
                      <span key={idx} className="badge" style={{ background: "rgba(255,255,255,0.06)", color: "var(--cyan-primary)", fontSize: "0.7rem" }}>
                        #{sk}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Flag & Notes */}
                {c.flag && (
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Flag Captured</div>
                    <code className="mono" style={{ fontSize: "0.75rem", color: "var(--emerald-academic)", background: "rgba(0,0,0,0.4)", padding: "3px 8px", borderRadius: "5px" }}>
                      {c.flag}
                    </code>
                  </div>
                )}
              </div>
            ))}

            {ctfs.length === 0 && (
              <div style={{ padding: "36px 20px", textAlign: "center", color: "var(--text-muted)", background: "rgba(255, 255, 255, 0.02)", borderRadius: "12px", border: "1px dashed var(--border-subtle)" }}>
                <Flag size={28} color="var(--purple-special)" style={{ margin: "0 auto 10px", display: "block", opacity: 0.7 }} />
                <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>
                  No CTF challenges logged yet
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-dim)", maxWidth: "420px", margin: "0 auto 14px" }}>
                  Your CTF journey starts now! When you conquer a machine or challenge on Hack The Box, Root-Me, or your Cyber Club, click below to record your triumph and earn Cyber XP.
                </p>
                <button onClick={() => setShowAddCtfModal(true)} className="btn btn-cyber" style={{ fontSize: "0.8rem", padding: "8px 16px" }}>
                  <Plus size={14} />
                  <span>Log First CTF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Cyber Club View */}
      {activeTab === "club" && (
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <Award size={22} color="var(--purple-special)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
              University Cybersecurity Club & Practical Arenas
            </h3>
          </div>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "20px", lineHeight: 1.6 }}>
            The club is your practical training ground. Focus on concrete skills gained, internal challenges won, 
            and hands-on workshops without bureaucratic administrative overhead.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "18px", borderRadius: "12px", border: "1px solid var(--border-subtle)" }}>
              <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "8px" }}>
                Upcoming Workshop: Binary Exploitation & Stack Canaries
              </h4>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "12px" }}>
                Deep-dive into bypassing \`__stack_chk_fail\` via format string arbitrary leaks and overwrite.
              </p>
              <span className="badge badge-special">Wednesday 13:15 Free Slot</span>
            </div>

            <div style={{ background: "rgba(255,255,255,0.03)", padding: "18px", borderRadius: "12px", border: "1px solid var(--border-subtle)" }}>
              <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "8px" }}>
                Club CTF Team League
              </h4>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "12px" }}>
                Team registration for upcoming weekend CTFtime competition. Assigned role: <strong>Pwn / Binary Exploitation Lead</strong>.
              </p>
              <span className="badge badge-cyan">Pre-requisite: pwntools mastery</span>
            </div>
          </div>
        </div>
      )}

      {/* Add CTF Modal */}
      {showAddCtfModal && (
        <div className="modal-overlay" onClick={() => setShowAddCtfModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "520px", padding: "26px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
                Log Conquered CTF Challenge
              </h3>
              <button onClick={() => setShowAddCtfModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitCtf} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Challenge / Box Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SickOS 1.2 / BabyROP"
                  className="input-field"
                  value={newCtf.name}
                  onChange={e => setNewCtf({ ...newCtf, name: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Platform
                  </label>
                  <select
                    className="input-field"
                    value={newCtf.platform}
                    onChange={e => setNewCtf({ ...newCtf, platform: e.target.value })}
                  >
                    <option value="Hack The Box">Hack The Box</option>
                    <option value="Root-Me">Root-Me</option>
                    <option value="TryHackMe">TryHackMe</option>
                    <option value="PicoCTF">PicoCTF</option>
                    <option value="Cyber Club">Cyber Club</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={newCtf.category}
                    onChange={e => setNewCtf({ ...newCtf, category: e.target.value })}
                  >
                    <option value="Binary Exploitation">Binary Exploitation ⭐</option>
                    <option value="Reverse Engineering">Reverse Engineering</option>
                    <option value="Web Security">Web Security</option>
                    <option value="Cryptography">Cryptography</option>
                    <option value="Forensics">Forensics</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Difficulty
                  </label>
                  <select
                    className="input-field"
                    value={newCtf.difficulty}
                    onChange={e => setNewCtf({ ...newCtf, difficulty: e.target.value })}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                    <option value="Insane">Insane</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Time Spent (Minutes)
                  </label>
                  <input
                    type="number"
                    min="10"
                    className="input-field mono"
                    value={newCtf.timeSpentMin}
                    onChange={e => setNewCtf({ ...newCtf, timeSpentMin: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Skills Used (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="GDB, ROP, Canary Leak, pwntools"
                  className="input-field"
                  value={newCtf.skillsPracticed}
                  onChange={e => setNewCtf({ ...newCtf, skillsPracticed: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Key Lesson Learned (Brief insight)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 16-byte stack alignment issue with MOVAPS instruction"
                  className="input-field"
                  value={newCtf.keyLearnings}
                  onChange={e => setNewCtf({ ...newCtf, keyLearnings: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Flag (optional)
                </label>
                <input
                  type="text"
                  placeholder="HTB{...}"
                  className="input-field mono"
                  value={newCtf.flag}
                  onChange={e => setNewCtf({ ...newCtf, flag: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "12px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddCtfModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-cyber">
                  ✓ Record & Claim Cyber XP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

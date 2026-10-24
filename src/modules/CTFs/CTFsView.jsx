// CTFsView.jsx - Dedicated CTFs & Challenges View
import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Flag, Trophy, Target, Shield, CheckCircle2, ExternalLink, Plus, Search, Filter } from "lucide-react";

export default function CTFsView() {
  const { ctfs = [], showToast } = useApp();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const defaultChallenges = ctfs.length > 0 ? ctfs : [
    { id: 1, title: "picoCTF - Buffer Overflow 0", platform: "picoCTF", category: "Binary Exploitation", points: 100, solved: true, date: "2026-10-24" },
    { id: 2, title: "TryHackMe - Steel Mountain", platform: "TryHackMe", category: "Web Security", points: 250, solved: true, date: "2026-10-22" },
    { id: 3, title: "HackTheBox - Lame", platform: "HackTheBox", category: "Network Security", points: 200, solved: true, date: "2026-10-20" },
    { id: 4, title: "picoCTF - x86 Assembly 1", platform: "picoCTF", category: "Reverse Engineering", points: 150, solved: true, date: "2026-10-18" },
    { id: 5, title: "TryHackMe - Blue (MS17-010)", platform: "TryHackMe", category: "Windows / Exploit", points: 200, solved: false, date: "In progress" },
    { id: 6, title: "HackTheBox - Sau", platform: "HackTheBox", category: "Web / SSRF", points: 300, solved: false, date: "Planned" },
  ];

  const solvedCount = defaultChallenges.filter(c => c.solved).length;
  const totalPoints = defaultChallenges.filter(c => c.solved).reduce((acc, c) => acc + c.points, 0);

  const filtered = defaultChallenges.filter(c => {
    if (filter === "solved") return c.solved;
    if (filter === "unsolved") return !c.solved;
    return true;
  }).filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="dashboard-container" style={{ paddingBottom: "60px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
            <Flag size={26} color="#38bdf8" /> CTFs & Challenges
          </h1>
          <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "2px" }}>
            Track your writeups, solved flags, and competition milestones.
          </p>
        </div>
        <button
          className="btn btn-primary"
          style={{ fontSize: "0.8rem", padding: "8px 14px" }}
          onClick={() => showToast && showToast("Challenge submission modal logged", "info")}
        >
          <Plus size={15} /> Add Challenge
        </button>
      </div>

      {/* Metrics Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px", margin: "14px 0" }}>
        <div className="db-card">
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total Solved</span>
          <span style={{ fontSize: "2rem", fontWeight: 800, color: "#38bdf8" }}>{solvedCount}</span>
          <span style={{ fontSize: "0.7rem", color: "#10b981" }}>+3 this week</span>
        </div>
        <div className="db-card">
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>CTF Score</span>
          <span style={{ fontSize: "2rem", fontWeight: 800, color: "#a855f7" }}>{totalPoints} pts</span>
          <span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>Across 3 platforms</span>
        </div>
        <div className="db-card">
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Primary Category</span>
          <span style={{ fontSize: "1.4rem", fontWeight: 700, color: "#00f2fe", marginTop: "4px" }}>Binary Exploit</span>
          <span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>60% mastery rate</span>
        </div>
        <div className="db-card">
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Target Milestone</span>
          <span style={{ fontSize: "1.4rem", fontWeight: 700, color: "#f59e0b", marginTop: "4px" }}>15 CTFs</span>
          <span style={{ fontSize: "0.7rem", color: "#38bdf8" }}>{15 - solvedCount} remaining</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div style={{ display: "flex", gap: "10px", alignItems: "center", margin: "12px 0" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
          <input
            type="text"
            placeholder="Search challenges or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ paddingLeft: "36px", height: "38px" }}
          />
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {["all", "solved", "unsolved"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                border: filter === f ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.08)",
                background: filter === f ? "rgba(56, 189, 248, 0.15)" : "rgba(255,255,255,0.03)",
                color: filter === f ? "#fff" : "var(--text-muted)",
                fontSize: "0.78rem",
                textTransform: "capitalize",
                cursor: "pointer",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.map(c => (
          <div key={c.id} className="db-card" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: "14px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: c.solved ? "rgba(16, 185, 129, 0.15)" : "rgba(56, 189, 248, 0.1)",
                border: `1px solid ${c.solved ? "rgba(16, 185, 129, 0.3)" : "rgba(56, 189, 248, 0.2)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: c.solved ? "#10b981" : "#38bdf8",
              }}>
                {c.solved ? <CheckCircle2 size={18} /> : <Flag size={18} />}
              </div>
              <div>
                <h4 style={{ fontSize: "0.88rem", fontWeight: 600, color: "#fff", margin: 0 }}>{c.title}</h4>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "3px" }}>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-dim)", background: "rgba(255,255,255,0.05)", padding: "1px 6px", borderRadius: "4px" }}>{c.platform}</span>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>{c.category}</span>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>• {c.date}</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#38bdf8" }}>{c.points} pts</span>
              <span style={{
                fontSize: "0.68rem", fontWeight: 700, padding: "3px 8px", borderRadius: "6px",
                background: c.solved ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                color: c.solved ? "#10b981" : "#f59e0b",
                border: `1px solid ${c.solved ? "rgba(16, 185, 129, 0.3)" : "rgba(245, 158, 11, 0.3)"}`
              }}>
                {c.solved ? "Solved" : "Pending"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

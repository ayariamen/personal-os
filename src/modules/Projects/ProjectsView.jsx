// ProjectsView.jsx - Dedicated Projects & Development Lab View
import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Code2, GitFork, Star, ExternalLink, Plus, Terminal, Cpu, Shield, Globe } from "lucide-react";

export default function ProjectsView() {
  const { showToast } = useApp();

  const projects = [
    {
      id: 1,
      name: "Aegis OS",
      desc: "Personal executive operating system with AI coach, university engine, and cyber progression telemetry.",
      tech: ["React", "FastAPI", "SQLite", "Ollama"],
      category: "Full Stack / AI",
      status: "Active",
      github: "https://github.com/ayariamen/personal-os",
      stars: 12,
      forks: 3
    },
    {
      id: 2,
      name: "Binary Vulnerability Scanner",
      desc: "Static analysis CLI tool inspecting ELF binaries for missing RELRO, stack canaries, NX, and ASLR bypasses.",
      tech: ["Python", "pwntools", "GDB", "Capstone"],
      category: "Cybersecurity",
      status: "In Progress",
      github: "#",
      stars: 8,
      forks: 1
    },
    {
      id: 3,
      name: "Async Port & Service Fingerprinter",
      desc: "Ultra-fast raw socket SYN scanner and banner grabber with multi-threaded service detection engine.",
      tech: ["C++", "POSIX Sockets", "pcap"],
      category: "Systems & Network",
      status: "Completed",
      github: "#",
      stars: 19,
      forks: 4
    },
    {
      id: 4,
      name: "X86-64 ROP Chain Synthesizer",
      desc: "Automated gadget finder and payload generator for bypassing DEP/NX in vulnerable 64-bit binaries.",
      tech: ["C", "Assembly", "Python"],
      category: "Exploitation",
      status: "Research",
      github: "#",
      stars: 15,
      forks: 2
    }
  ];

  return (
    <div className="dashboard-container" style={{ paddingBottom: "60px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
            <Code2 size={26} color="#38bdf8" /> Projects & Research Lab
          </h1>
          <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "2px" }}>
            Engineering portfolio, cybersecurity tools, and systems prototypes.
          </p>
        </div>
        <button
          className="btn btn-primary"
          style={{ fontSize: "0.8rem", padding: "8px 14px" }}
          onClick={() => showToast && showToast("Create project modal opened", "info")}
        >
          <Plus size={15} /> New Project
        </button>
      </div>

      {/* Grid of Projects */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px", marginTop: "14px" }}>
        {projects.map(p => (
          <div key={p.id} className="db-card" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span style={{ fontSize: "0.68rem", color: "#38bdf8", fontWeight: 600, textTransform: "uppercase" }}>{p.category}</span>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", margin: "4px 0" }}>{p.name}</h3>
              </div>
              <span style={{
                fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: "6px",
                background: p.status === "Active" ? "rgba(56, 189, 248, 0.15)" : "rgba(16, 185, 129, 0.15)",
                color: p.status === "Active" ? "#38bdf8" : "#10b981",
                border: `1px solid ${p.status === "Active" ? "rgba(56, 189, 248, 0.3)" : "rgba(16, 185, 129, 0.3)"}`
              }}>
                {p.status}
              </span>
            </div>

            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.5, margin: "10px 0 14px" }}>
              {p.desc}
            </p>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
              {p.tech.map((t, idx) => (
                <span key={idx} style={{
                  fontSize: "0.68rem", background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)", color: "#cbd5e1",
                  borderRadius: "4px", padding: "2px 7px"
                }}>
                  {t}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255, 255, 255, 0.06)", paddingTop: "10px", marginTop: "auto" }}>
              <div style={{ display: "flex", gap: "12px", color: "var(--text-dim)", fontSize: "0.74rem" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Star size={12} /> {p.stars}</span>
                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><GitFork size={12} /> {p.forks}</span>
              </div>
              {p.github !== "#" && (
                <a
                  href={p.github}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.74rem", color: "#38bdf8", textDecoration: "none" }}
                >
                  GitHub <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

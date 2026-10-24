// SettingsView.jsx - Dedicated Settings & Profile Configuration View
import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Settings, User, Bell, Moon, Shield, Download, Upload, RotateCcw, Bot, HardDrive, Check } from "lucide-react";

export default function SettingsView() {
  const { exportDataJson, importDataJson, resetToFactoryDefaults, showToast } = useApp();
  const fileInputRef = React.useRef(null);

  const [aiProvider, setAiProvider] = useState("ollama");
  const [modelName, setModelName] = useState("qwen2.5:3b");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dailyBriefing, setDailyBriefing] = useState(true);

  return (
    <div className="dashboard-container" style={{ paddingBottom: "60px", maxWidth: "1000px" }}>
      {/* Header */}
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
          <Settings size={26} color="#38bdf8" /> System Settings
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "2px" }}>
          Configure telemetry, AI mentor endpoints, profile parameters, and database snapshots.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Profile Card */}
        <div className="db-card" style={{ padding: "18px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <User size={16} color="#38bdf8" /> Operator Profile
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "50%",
              background: "linear-gradient(135deg, #2563eb, #38bdf8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.4rem", fontWeight: 800, color: "#fff"
            }}>
              A
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff", margin: 0 }}>Ayariamen</h4>
              <p style={{ fontSize: "0.76rem", color: "var(--text-muted)", margin: "2px 0 0" }}>Student • Learner • Builder</p>
              <div style={{ display: "flex", gap: "6px", marginTop: "6px" }}>
                <span className="badge badge-cyan" style={{ fontSize: "0.65rem" }}>Engineering CS</span>
                <span className="badge badge-special" style={{ fontSize: "0.65rem" }}>Cybersecurity Specialist</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Mentor Settings */}
        <div className="db-card" style={{ padding: "18px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <Bot size={16} color="#00f2fe" /> Aegis Coach Engine Settings
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block", marginBottom: "6px" }}>AI Backend Provider</label>
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value)}
                className="input-field"
                style={{ height: "38px" }}
              >
                <option value="ollama">Ollama Local Daemon (Port 11434)</option>
                <option value="openai">Custom OpenAI-Compatible API</option>
                <option value="mock">Built-in Rule Heuristics Engine</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block", marginBottom: "6px" }}>Target LLM Model</label>
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="input-field"
                style={{ height: "38px" }}
              />
            </div>
          </div>
        </div>

        {/* System & Telemetry */}
        <div className="db-card" style={{ padding: "18px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <HardDrive size={16} color="#a855f7" /> Data Storage & Backup
          </h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "4px" }}>
            <button className="btn btn-secondary" onClick={exportDataJson} style={{ fontSize: "0.8rem" }}>
              <Download size={14} /> Export Backup (.json)
            </button>
            <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} style={{ fontSize: "0.8rem" }}>
              <Upload size={14} /> Import Backup
            </button>
            <button className="btn btn-danger" onClick={resetToFactoryDefaults} style={{ fontSize: "0.8rem" }}>
              <RotateCcw size={14} /> Factory Reset
            </button>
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
    </div>
  );
}

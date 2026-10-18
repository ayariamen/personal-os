// CareerView.jsx - LinkedIn & CV Career Acceleration Engine

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { 
  Briefcase, 
  Globe, 
  FileText, 
  CheckCircle, 
  Copy, 
  Sparkles, 
  Award, 
  ExternalLink 
} from "lucide-react";

export default function CareerView() {
  const { career, setCareer, subjects, ctfs, showToast } = useApp();
  const [copiedBio, setCopiedBio] = useState(false);

  const toggleChecklist = (type, itemId) => {
    setCareer(prev => {
      const section = prev[type];
      const updatedList = section.checklist.map(item => {
        if (item.id !== itemId) return item;
        return { ...item, done: !item.done };
      });
      // Recalculate %
      const doneCount = updatedList.filter(i => i.done).length;
      const readiness = Math.round((doneCount / updatedList.length) * 100);

      return {
        ...prev,
        [type]: {
          ...section,
          readiness,
          checklist: updatedList
        }
      };
    });
    showToast("Career readiness updated", "success");
  };

  const topCTFs = ctfs.filter(c => c.status === "Conquered").slice(0, 5);

  const generatedPortfolioText = `
### 👨‍💻 Technical Profile & Offensive Security Portfolio (2026/27)

**Core Focus:** Low-Level Systems, Binary Exploitation (x86_64), and Secure Software Engineering
**University Status:** Computer Science & Cybersecurity Target Academic Year (Targeting >= 15.00/20 General Average)

#### 🛠️ Technical Competencies:
- **Low-Level & Languages:** C, C++, Python (pwntools, Scapy), x86_64 Assembly, SQL, Modern JavaScript
- **Exploit Development:** Stack Buffer Overflows, ROP Gadget Chains, Format String Vulnerabilities, Linux ELF Internals, Memory Layout & Calling Conventions (System V AMD64)
- **Security Tooling:** GDB (pwndbg/GEF), Ghidra, Wireshark, Burp Suite, Nmap, Checksec
- **Database & Architecture:** Relational Normalization (3NF/BCNF), Relational Algebra, Graph Theory Algorithms (Dijkstra, Bellman-Ford)

#### 🏁 Conquered CTF Highlights:
${topCTFs.length > 0 ? topCTFs.map(c => `- **${c.name}** (${c.platform} • ${c.difficulty}) — Category: ${c.category}. Skills: ${c.skillsPracticed?.join(", ")}`).join("\n") : "- *[No CTFs logged yet — conquered challenges will appear here automatically]*"}
  `.trim();

  const handleCopyPortfolio = () => {
    navigator.clipboard.writeText(generatedPortfolioText);
    setCopiedBio(true);
    showToast("CV Technical Profile copied to clipboard!", "success");
    setTimeout(() => setCopiedBio(false), 2000);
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
        background: "linear-gradient(135deg, rgba(17, 24, 39, 0.9) 0%, rgba(10, 35, 55, 0.9) 100%)",
        border: "1px solid rgba(0, 242, 254, 0.25)"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <Briefcase size={26} color="var(--cyan-primary)" />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              Career Acceleration & Portfolio Builder
            </h1>
            <span className="badge badge-cyan">Day-1 Employability</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Building your LinkedIn presence and CV alongside university so you graduate fully employable.
          </p>
        </div>

        <button
          onClick={handleCopyPortfolio}
          className="btn btn-primary"
          style={{ padding: "10px 18px" }}
        >
          <Copy size={15} />
          <span>{copiedBio ? "✓ Copied to Clipboard" : "Export Markdown CV Profile"}</span>
        </button>
      </div>

      {/* Two Column: LinkedIn Readiness vs CV Readiness */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
        gap: "20px"
      }}>
        {/* Column 1: LinkedIn Optimization */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(10, 102, 194, 0.2)",
                color: "#0a66c2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Globe size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                  LinkedIn Strategy
                </h3>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Professional Outreach & Network</span>
              </div>
            </div>

            <span className="mono" style={{ fontSize: "1.3rem", fontWeight: 800, color: "#00f2fe" }}>
              {career.linkedIn.readiness}%
            </span>
          </div>

          <div className="progress-container" style={{ marginBottom: "18px" }}>
            <div className="progress-fill progress-cyan" style={{ width: `${career.linkedIn.readiness}%` }} />
          </div>

          {/* Checklist */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {career.linkedIn.checklist.map(item => (
              <div
                key={item.id}
                onClick={() => toggleChecklist("linkedIn", item.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: item.done ? "rgba(0, 242, 254, 0.08)" : "rgba(255, 255, 255, 0.03)",
                  border: item.done ? "1px solid rgba(0, 242, 254, 0.3)" : "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  cursor: "pointer",
                  transition: "all 0.15s"
                }}
              >
                <div style={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "4px",
                  border: item.done ? "none" : "2px solid var(--border-subtle)",
                  background: item.done ? "var(--cyan-primary)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#070a12",
                  flexShrink: 0
                }}>
                  {item.done && <CheckCircle size={14} fill="#070a12" stroke="#00f2fe" />}
                </div>
                <span style={{ fontSize: "0.84rem", color: item.done ? "#fff" : "var(--text-muted)" }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Technical CV Readiness */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "rgba(16, 185, 129, 0.2)",
                color: "var(--emerald-academic)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <FileText size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                  Technical CV Profile
                </h3>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Targeting Offensive Security Roles</span>
              </div>
            </div>

            <span className="mono" style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--emerald-academic)" }}>
              {career.cv.readiness}%
            </span>
          </div>

          <div className="progress-container" style={{ marginBottom: "18px" }}>
            <div className="progress-fill progress-emerald" style={{ width: `${career.cv.readiness}%` }} />
          </div>

          {/* Checklist */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {career.cv.checklist.map(item => (
              <div
                key={item.id}
                onClick={() => toggleChecklist("cv", item.id)}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: item.done ? "rgba(16, 185, 129, 0.08)" : "rgba(255, 255, 255, 0.03)",
                  border: item.done ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  cursor: "pointer",
                  transition: "all 0.15s"
                }}
              >
                <div style={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "4px",
                  border: item.done ? "none" : "2px solid var(--border-subtle)",
                  background: item.done ? "var(--emerald-academic)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#070a12",
                  flexShrink: 0
                }}>
                  {item.done && <CheckCircle size={14} fill="#070a12" stroke="#10b981" />}
                </div>
                <span style={{ fontSize: "0.84rem", color: item.done ? "#fff" : "var(--text-muted)" }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Generated Profile Preview */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={18} color="var(--cyan-primary)" />
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff" }}>
              Live Auto-Generated CV Skills & CTF Portfolio
            </h3>
          </div>
          <button
            onClick={handleCopyPortfolio}
            className="btn btn-secondary"
            style={{ fontSize: "0.8rem", padding: "6px 12px" }}
          >
            <Copy size={13} />
            <span>Copy Snippet</span>
          </button>
        </div>

        <pre style={{
          background: "#080c14",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "18px 22px",
          color: "#cbd5e1",
          fontFamily: "var(--font-mono)",
          fontSize: "0.82rem",
          whiteSpace: "pre-wrap",
          lineHeight: 1.6
        }}>
          {generatedPortfolioText}
        </pre>
      </div>

    </div>
  );
}

// AcademicEngineView.jsx - The Comprehensive 12-Subject Academic Engine & Simulator

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { 
  calculateUniversityMetrics, 
  calculateRequiredMark, 
  calculateGlobalRequiredAverage,
  TARGET_GRADE,
  OFFICIAL_DIVISOR
} from "../../utils/calculations";
import { 
  GraduationCap, 
  Sliders, 
  HelpCircle, 
  AlertTriangle, 
  CheckCircle, 
  ChevronRight, 
  BookOpen, 
  X,
  Sparkles,
  ArrowUpRight
} from "lucide-react";

export default function AcademicEngineView() {
  const { subjects, updateSubjectGrades, setSubjects } = useApp();

  const [useHypothetical, setUseHypothetical] = useState(false);
  const [selectedSubjectForModal, setSelectedSubjectForModal] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'exam' | 'ds' | 'high_coeff'

  // Run metrics
  const realMetrics = calculateUniversityMetrics(subjects, false);
  const simMetrics = calculateUniversityMetrics(subjects, true);
  const activeMetrics = useHypothetical ? simMetrics : realMetrics;

  const globalRequired = calculateGlobalRequiredAverage(subjects, TARGET_GRADE, OFFICIAL_DIVISOR);

  const filteredSubjects = activeMetrics.subjectResults.filter(sub => {
    if (activeTab === "exam") return sub.regime === "EXAM";
    if (activeTab === "ds") return sub.regime === "DS";
    if (activeTab === "high_coeff") return sub.coefficient >= 1.5;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Header & Simulator Toggle */}
      <div className="glass-panel" style={{
        padding: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "18px",
        background: useHypothetical 
          ? "linear-gradient(135deg, rgba(20, 24, 45, 0.9) 0%, rgba(35, 20, 60, 0.9) 100%)"
          : "var(--bg-surface)"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <GraduationCap size={26} color="var(--emerald-academic)" />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              Academic Intelligence Engine
            </h1>
            <span className="badge badge-special">12 Subjects • Divisor {OFFICIAL_DIVISOR}</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Engineered for a strict target of <strong style={{ color: "#fff" }}>&ge; 15.00/20</strong> with non-equal coefficient weighting.
          </p>
        </div>

        {/* Hypothetical Sandbox Mode Switch */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => setUseHypothetical(!useHypothetical)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "0.85rem",
              fontWeight: 700,
              cursor: "pointer",
              background: useHypothetical ? "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)" : "rgba(255, 255, 255, 0.06)",
              border: useHypothetical ? "1px solid #ec4899" : "1px solid var(--border-subtle)",
              color: "#fff",
              boxShadow: useHypothetical ? "0 0 20px rgba(168, 85, 247, 0.4)" : "none",
              transition: "all 0.2s"
            }}
          >
            <Sliders size={16} />
            <span>{useHypothetical ? "✨ Sandbox Simulator (Active)" : "Launch 'What-If?' Simulator"}</span>
          </button>
        </div>
      </div>

      {/* Target Progress Bar & High-Level Summary Card */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
          marginBottom: "20px"
        }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              {useHypothetical ? "Simulated Average" : "Projected Final Average"}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.4rem", fontWeight: 800, color: activeMetrics.projectedAverage >= 15 ? "var(--emerald-academic)" : "var(--amber-warn)" }}>
                {activeMetrics.projectedAverage.toFixed(2)}
              </span>
              <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>/ 20</span>
            </div>
            {useHypothetical && (
              <div style={{ fontSize: "0.75rem", color: "var(--purple-special)", marginTop: "2px" }}>
                Delta vs Confirmed: {(activeMetrics.projectedAverage - realMetrics.currentConfirmedAverage).toFixed(2)} pts
              </div>
            )}
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              General Target Status
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.4rem", fontWeight: 800, color: "#fff" }}>
                15.00
              </span>
              <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>/ 20</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: activeMetrics.gapToTarget <= 0 ? "var(--emerald-academic)" : "#fb7185" }}>
              {activeMetrics.gapToTarget <= 0 ? "✓ 15.00 Target Met!" : `Need +${activeMetrics.gapToTarget} pts to hit target`}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              Global Required Assessment Average
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.4rem", fontWeight: 800, color: globalRequired.requiredAverage <= 16 ? "var(--cyan-primary)" : "#fb7185" }}>
                {globalRequired.requiredAverage.toFixed(2)}
              </span>
              <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>/ 20</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>
              Average score needed on remaining exams/DS
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              Total Coefficient Sum & Divisor
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.4rem", fontWeight: 800, color: "#fff" }}>
                {activeMetrics.totalSumOfCoefficients.toFixed(1)}
              </span>
              <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>/ {OFFICIAL_DIVISOR}</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>
              Official University Divisor applied
            </div>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "6px" }}>
            <span>Trajectory toward Honors (15.00/20)</span>
            <span className="mono" style={{ fontWeight: 700, color: "#fff" }}>{activeMetrics.progressPercent}%</span>
          </div>
          <div className="progress-container" style={{ height: "10px" }}>
            <div 
              className="progress-fill progress-emerald" 
              style={{ width: `${Math.min(100, activeMetrics.progressPercent)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* High-Weight Strategic Advisory */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "16px"
      }}>
        <div className="glass-panel" style={{
          padding: "18px",
          border: "1px solid rgba(245, 158, 11, 0.3)",
          background: "rgba(245, 158, 11, 0.05)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <AlertTriangle size={18} color="#f59e0b" />
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#fbbf24" }}>
              High-Weight Coefficient Watch: Théorie des graphes & Éthique (Coeff 2.0)
            </h4>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Subjects with a coefficient of <strong>2.0</strong> exert double the influence on your general average compared to coeff 1.0 subjects. Prioritize keeping these modules above 15.00.
          </p>
        </div>

        <div className="glass-panel" style={{
          padding: "18px",
          border: "1px solid rgba(0, 242, 254, 0.3)",
          background: "rgba(0, 242, 254, 0.05)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <Sparkles size={18} color="var(--cyan-primary)" />
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--cyan-primary)" }}>
              High-Leverage Strategic Compensation
            </h4>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            A high mark in <em>Éthique et lois des IT</em> (Coeff 2.0), <em>Théorie des graphes</em> (Coeff 2.0), or <em>Base de données</em> (Coeff 1.5) provides massive buffer points to safeguard your 15.00 university target.
          </p>
        </div>
      </div>

      {/* Subjects Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "10px" }}>
        {[
          { id: "all", label: "All 12 Subjects" },
          { id: "high_coeff", label: "High Coefficient (>= 1.5)" },
          { id: "exam", label: "EXAM Regime (70/30)" },
          { id: "ds", label: "DS Regime (40/40/20)" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "6px 14px",
              borderRadius: "8px",
              fontSize: "0.82rem",
              fontWeight: activeTab === tab.id ? 700 : 500,
              background: activeTab === tab.id ? "rgba(255, 255, 255, 0.1)" : "transparent",
              border: "none",
              color: activeTab === tab.id ? "#fff" : "var(--text-muted)",
              cursor: "pointer"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 12 Subjects Table */}
      <div className="glass-panel" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.86rem" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)", background: "rgba(255, 255, 255, 0.02)" }}>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Subject</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Coeff</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Regime & Formula</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Continuous (CC)</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>DS1 / Exam</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>DS2 / Future</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Projected Mark</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Contribution</th>
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Solver</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubjects.map(sub => {
              const grades = useHypothetical ? sub.hypotheticalGrades : sub.confirmedGrades;
              const isExam = sub.regime === "EXAM";
              const isHighCoeff = sub.coefficient >= 1.5;

              return (
                <tr 
                  key={sub.id} 
                  style={{ 
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                    transition: "background 0.15s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  {/* Name & Formats */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span>{sub.name}</span>
                      {isHighCoeff && <span className="badge badge-special" style={{ fontSize: "0.65rem" }}>High Impact</span>}
                    </div>
                    <div style={{ display: "flex", gap: "4px", marginTop: "4px" }}>
                      {sub.formats.map(f => (
                        <span 
                          key={f} 
                          className={f === "COUR" ? "badge badge-cours" : f === "TD" ? "badge badge-td" : "badge badge-tp"}
                          style={{ fontSize: "0.65rem", padding: "1px 5px" }}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Coeff */}
                  <td style={{ padding: "14px 18px" }}>
                    <span className="mono" style={{ fontWeight: 800, fontSize: "0.95rem", color: isHighCoeff ? "var(--cyan-primary)" : "#fff" }}>
                      {sub.coefficient}
                    </span>
                  </td>

                  {/* Regime */}
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {isExam ? "70% Exam + 30% CC" : "40% DS1 + 40% DS2 + 20% CC"}
                    </span>
                  </td>

                  {/* CC Mark */}
                  <td style={{ padding: "14px 18px" }}>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="20"
                      className="input-field mono"
                      style={{ width: "70px", padding: "6px 8px" }}
                      value={grades.cc ?? ""}
                      placeholder="--"
                      onChange={e => updateSubjectGrades(sub.id, "cc", e.target.value, useHypothetical)}
                    />
                  </td>

                  {/* DS1 or Exam */}
                  <td style={{ padding: "14px 18px" }}>
                    {isExam ? (
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        className="input-field mono"
                        style={{ width: "70px", padding: "6px 8px" }}
                        value={grades.exam ?? ""}
                        placeholder="Exam"
                        onChange={e => updateSubjectGrades(sub.id, "exam", e.target.value, useHypothetical)}
                      />
                    ) : (
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        className="input-field mono"
                        style={{ width: "70px", padding: "6px 8px" }}
                        value={grades.ds1 ?? ""}
                        placeholder="DS1"
                        onChange={e => updateSubjectGrades(sub.id, "ds1", e.target.value, useHypothetical)}
                      />
                    )}
                  </td>

                  {/* DS2 or N/A */}
                  <td style={{ padding: "14px 18px" }}>
                    {!isExam ? (
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        className="input-field mono"
                        style={{ width: "70px", padding: "6px 8px" }}
                        value={grades.ds2 ?? ""}
                        placeholder="DS2"
                        onChange={e => updateSubjectGrades(sub.id, "ds2", e.target.value, useHypothetical)}
                      />
                    ) : (
                      <span style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>Final Exam only</span>
                    )}
                  </td>

                  {/* Projected Mark */}
                  <td style={{ padding: "14px 18px" }}>
                    <span 
                      className="mono" 
                      style={{ 
                        fontWeight: 800, 
                        fontSize: "1rem", 
                        color: sub.metrics.projected >= 15 ? "var(--emerald-academic)" : sub.metrics.projected < 13 ? "#fb7185" : "var(--amber-warn)" 
                      }}
                    >
                      {sub.metrics.projected.toFixed(2)}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>/20</span>
                  </td>

                  {/* Contribution */}
                  <td style={{ padding: "14px 18px" }}>
                    <div className="mono" style={{ fontWeight: 600, color: "var(--cyan-primary)" }}>
                      +{sub.contributionToAverage} pts
                    </div>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>
                      of {OFFICIAL_DIVISOR}
                    </div>
                  </td>

                  {/* Action / Solver */}
                  <td style={{ padding: "14px 18px" }}>
                    <button
                      onClick={() => setSelectedSubjectForModal(sub)}
                      className="btn btn-secondary"
                      style={{ padding: "5px 10px", fontSize: "0.75rem" }}
                      title="Calculate required mark to reach 15/20"
                    >
                      <span>Required Mark</span>
                      <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Required Mark Solver & Topics Modal */}
      {selectedSubjectForModal && (
        <div className="modal-overlay" onClick={() => setSelectedSubjectForModal(null)}>
          <div 
            className="modal-content" 
            onClick={e => e.stopPropagation()} 
            style={{ maxWidth: "560px", padding: "26px" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "18px" }}>
              <div>
                <span className="badge badge-special" style={{ marginBottom: "6px" }}>
                  Coeff {selectedSubjectForModal.coefficient} • {selectedSubjectForModal.regime}
                </span>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#fff" }}>
                  {selectedSubjectForModal.name}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedSubjectForModal(null)}
                style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Target Solver Card */}
            {(() => {
              const req = calculateRequiredMark(selectedSubjectForModal, TARGET_GRADE);
              return (
                <div style={{
                  background: "rgba(0, 242, 254, 0.08)",
                  border: "1px solid rgba(0, 242, 254, 0.25)",
                  borderRadius: "14px",
                  padding: "18px",
                  marginBottom: "20px"
                }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--cyan-primary)", marginBottom: "4px" }}>
                    Mathematical Target Solver (15.00/20 Target)
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", margin: "8px 0" }}>
                    <span className="mono" style={{ fontSize: "2rem", fontWeight: 800, color: req.isPossible ? "#fff" : "#fb7185" }}>
                      {req.requiredScore.toFixed(2)}
                    </span>
                    <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>/ 20 needed on {req.assessmentName}</span>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-main)" }}>
                    {req.description}
                  </p>
                </div>
              );
            })()}

            {/* Topic Mastery Breakdown */}
            <div style={{ marginBottom: "16px" }}>
              <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "10px" }}>
                Topic Mastery Breakdown
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(selectedSubjectForModal.topics || []).map(topic => (
                  <div 
                    key={topic.id}
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "#fff" }}>
                        {topic.name}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: topic.mastery < 60 ? "#fb7185" : topic.mastery < 80 ? "#fbbf24" : "var(--emerald-academic)" }}>
                        {topic.mastery < 60 ? "🔴 Weak Area" : topic.mastery < 80 ? "🟡 Developing" : "🟢 Mastered"}
                      </div>
                    </div>
                    <div className="mono" style={{ fontSize: "0.9rem", fontWeight: 700, color: "#fff" }}>
                      {topic.mastery}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" onClick={() => setSelectedSubjectForModal(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

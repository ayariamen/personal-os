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
  const { subjects, updateSubjectGrades, setSubjects, academicTarget = 12.0, setAcademicTarget } = useApp();

  const [useHypothetical, setUseHypothetical] = useState(false);
  const [selectedSubjectForModal, setSelectedSubjectForModal] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'exam' | 'ds' | 'high_coeff'

  // Run metrics
  const realMetrics = calculateUniversityMetrics(subjects, false);
  const simMetrics = calculateUniversityMetrics(subjects, true);
  const activeMetrics = useHypothetical ? simMetrics : realMetrics;

  const currentTarget = typeof academicTarget === "number" ? academicTarget : 12.0;
  const globalRequired = calculateGlobalRequiredAverage(subjects, currentTarget, OFFICIAL_DIVISOR);

  const filteredSubjects = activeMetrics.subjectResults.filter(sub => {
    if (activeTab === "exam") return sub.regime === "EXAM";
    if (activeTab === "ds") return sub.regime === "DS";
    if (activeTab === "high_coeff") return sub.coefficient >= 1.5;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Header & Controls */}
      <div className="glass-panel" style={{
        padding: "20px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
        background: useHypothetical 
          ? "rgba(25, 20, 45, 0.9)"
          : "var(--bg-surface)",
        border: "1px solid var(--border-subtle)"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <GraduationCap size={24} color="var(--cyan-primary)" />
            <h1 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#fff" }}>
              Academic Engine & Curriculum
            </h1>
            <span className="badge badge-cyan">12 Modules • Divisor {OFFICIAL_DIVISOR}</span>
          </div>
          <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Weighted academic performance calculations across the semester curriculum.
          </p>
        </div>

        {/* User Academic Target & Simulator Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          {/* Target Configurator */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255, 255, 255, 0.04)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "8px",
            padding: "4px 10px"
          }}>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>Personal Target:</span>
            <input
              type="number"
              min="10"
              max="20"
              step="0.5"
              value={currentTarget}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0 && val <= 20 && setAcademicTarget) {
                  setAcademicTarget(val);
                }
              }}
              style={{
                width: "56px",
                padding: "3px 6px",
                borderRadius: "5px",
                background: "rgba(0, 0, 0, 0.4)",
                border: "1px solid var(--border-subtle)",
                color: "var(--cyan-primary)",
                fontWeight: 700,
                fontSize: "0.82rem",
                textAlign: "center"
              }}
            />
            <span style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>/ 20</span>
          </div>

          {/* Hypothetical Sandbox Mode Switch */}
          <button
            onClick={() => setUseHypothetical(!useHypothetical)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "8px",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
              background: useHypothetical ? "rgba(0, 242, 254, 0.15)" : "rgba(255, 255, 255, 0.05)",
              border: useHypothetical ? "1px solid var(--cyan-primary)" : "1px solid var(--border-subtle)",
              color: useHypothetical ? "var(--cyan-primary)" : "#fff",
              transition: "all 0.15s ease"
            }}
          >
            <Sliders size={15} />
            <span>{useHypothetical ? "Simulator Mode (Active)" : "Sandbox Simulator"}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="glass-panel" style={{ padding: "22px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px"
        }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              {useHypothetical ? "Simulated Average" : "Projected Semester Average"}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.2rem", fontWeight: 800, color: "#fff" }}>
                {activeMetrics.projectedAverage.toFixed(2)}
              </span>
              <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>/ 20</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "2px" }}>
              {useHypothetical 
                ? `Delta vs Confirmed: ${(activeMetrics.projectedAverage - realMetrics.currentConfirmedAverage).toFixed(2)} pts`
                : "Weighted projection across 12 modules"}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              Confirmed Base Average
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--cyan-primary)" }}>
                {realMetrics.currentConfirmedAverage.toFixed(2)}
              </span>
              <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>/ 20</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "2px" }}>
              Actual marks from graded assessments
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              Cumulative Weighted Points
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.2rem", fontWeight: 800, color: "#fff" }}>
                {activeMetrics.totalProjectedWeightedPoints.toFixed(1)}
              </span>
              <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>pts</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "2px" }}>
              Confirmed: {activeMetrics.totalConfirmedWeightedPoints.toFixed(1)} pts
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>
              Coefficients & Divisor
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "4px" }}>
              <span className="mono" style={{ fontSize: "2.2rem", fontWeight: 800, color: "#fff" }}>
                {activeMetrics.totalSumOfCoefficients.toFixed(1)}
              </span>
              <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>/ {OFFICIAL_DIVISOR}</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "2px" }}>
              Official university divisor applied
            </div>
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
          padding: "16px 18px",
          border: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <AlertTriangle size={16} color="var(--amber-warn)" />
            <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff" }}>
              High-Coefficient Weighting: Théorie des graphes & Éthique (Coeff 2.0)
            </h4>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Modules with a coefficient of <strong>2.0</strong> exert double the mathematical influence on your semester average compared to 1.0 coefficient modules.
          </p>
        </div>

        <div className="glass-panel" style={{
          padding: "16px 18px",
          border: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <BookOpen size={16} color="var(--cyan-primary)" />
            <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff" }}>
              Assessment Distribution & Divisor Impact
            </h4>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Total weighted points are scaled against the official university divisor of <strong>15.5</strong>. High scores in core subjects provide substantial baseline stability.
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
              <th style={{ padding: "14px 18px", color: "var(--text-muted)", fontWeight: 600 }}>Details</th>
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
                        color: sub.metrics.projected >= currentTarget ? "var(--emerald-academic)" : sub.metrics.projected < 10 ? "#fb7185" : "var(--amber-warn)" 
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
                      title="View module breakdown and topics"
                    >
                      <span>Details</span>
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

            {/* Assessment Structure & Score Card */}
            {(() => {
              const subGrade = calculateSubjectGrade(selectedSubjectForModal, useHypothetical);
              const isExam = selectedSubjectForModal.regime === "EXAM";
              return (
                <div style={{
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "12px",
                  padding: "16px",
                  marginBottom: "20px"
                }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--cyan-primary)", marginBottom: "10px" }}>
                    Assessment Breakdown & Weighting
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "12px", fontSize: "0.82rem" }}>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Regime:</span>
                      <div style={{ fontWeight: 700, color: "#fff", marginTop: "2px" }}>
                        {selectedSubjectForModal.regime} ({isExam ? "70% Exam + 30% CC" : "40% DS1 + 40% DS2 + 20% CC"})
                      </div>
                    </div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Coefficient:</span>
                      <div style={{ fontWeight: 700, color: "#fff", marginTop: "2px" }}>
                        {selectedSubjectForModal.coefficient}x weight
                      </div>
                    </div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Confirmed Score:</span>
                      <div className="mono" style={{ fontWeight: 700, color: "var(--cyan-primary)", marginTop: "2px" }}>
                        {subGrade.currentConfirmed.toFixed(2)} / 20
                      </div>
                    </div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Projected Score:</span>
                      <div className="mono" style={{ fontWeight: 700, color: "#fff", marginTop: "2px" }}>
                        {subGrade.projected.toFixed(2)} / 20
                      </div>
                    </div>
                  </div>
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

// StudySessionModal.jsx - Interactive Focus Session Runner & Study Logger

import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Play, Pause, Square, CheckCircle, Clock, BookOpen, Target, Sparkles, X } from "lucide-react";
import confetti from "canvas-confetti";

export default function StudySessionModal() {
  const { 
    isStudyModalOpen, 
    setIsStudyModalOpen, 
    subjects, 
    completeStudySession,
    cyberSkills
  } = useApp();

  const [sessionType, setSessionType] = useState("academic"); // 'academic' | 'cyber'
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || "theorie_graphes");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [sessionGoal, setSessionGoal] = useState("");
  const [notes, setNotes] = useState("");

  // Timer state
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSecondsElapsed(sec => sec + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isStudyModalOpen) return null;

  const currentSubject = subjects.find(s => s.id === selectedSubjectId);
  const currentTopics = sessionType === "academic" 
    ? (currentSubject?.topics || [])
    : (cyberSkills.flatMap(c => c.children) || []);

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleStartTimer = () => {
    setIsActive(true);
  };

  const handlePauseTimer = () => {
    setIsActive(false);
  };

  const handleResetTimer = () => {
    setIsActive(false);
    setSecondsElapsed(0);
  };

  const handleFinishSession = () => {
    setIsActive(false);
    const durationMin = Math.max(1, Math.round(secondsElapsed / 60));

    completeStudySession({
      subjectId: sessionType === "academic" ? selectedSubjectId : null,
      isCyber: sessionType === "cyber",
      topic: selectedTopic || (sessionType === "academic" ? `${currentSubject?.name} Review` : "Cybersecurity Practice"),
      durationMin,
      notes: notes || sessionGoal || "Focused study session completed."
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    setSessionCompleted(true);
    setTimeout(() => {
      setSessionCompleted(false);
      handleResetTimer();
      setIsStudyModalOpen(false);
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={() => setIsStudyModalOpen(false)}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: "560px", padding: "26px", border: "1px solid rgba(0, 242, 254, 0.3)" }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#070a12"
            }}>
              <Clock size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>Interactive Focus Session</h2>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Study actively, earn XP, and advance subject mastery</p>
            </div>
          </div>
          <button 
            onClick={() => setIsStudyModalOpen(false)}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Track Selector */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
          <button
            onClick={() => setSessionType("academic")}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              fontSize: "0.85rem",
              fontWeight: 700,
              cursor: "pointer",
              background: sessionType === "academic" ? "rgba(0, 242, 254, 0.15)" : "rgba(255, 255, 255, 0.04)",
              border: sessionType === "academic" ? "1px solid var(--cyan-primary)" : "1px solid var(--border-subtle)",
              color: sessionType === "academic" ? "#fff" : "var(--text-muted)",
              transition: "all 0.2s"
            }}
          >
            🎓 University Subject
          </button>
          <button
            onClick={() => setSessionType("cyber")}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              fontSize: "0.85rem",
              fontWeight: 700,
              cursor: "pointer",
              background: sessionType === "cyber" ? "rgba(168, 85, 247, 0.2)" : "rgba(255, 255, 255, 0.04)",
              border: sessionType === "cyber" ? "1px solid var(--purple-special)" : "1px solid var(--border-subtle)",
              color: sessionType === "cyber" ? "#fff" : "var(--text-muted)",
              transition: "all 0.2s"
            }}
          >
            ⚡ Cyber / Pwn Track
          </button>
        </div>

        {/* Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
          {sessionType === "academic" ? (
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
                Select Subject (Coeff / Regime)
              </label>
              <select
                className="input-field"
                value={selectedSubjectId}
                onChange={e => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedTopic("");
                }}
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id} style={{ background: "#0b0f19", color: "#fff" }}>
                    {s.name} (Coeff: {s.coefficient} • {s.regime})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
                Cybersecurity Domain
              </label>
              <select
                className="input-field"
                value={selectedTopic}
                onChange={e => setSelectedTopic(e.target.value)}
              >
                <option value="" style={{ background: "#0b0f19" }}>-- Choose Cyber Domain / Node --</option>
                {cyberSkills.map(skill => (
                  <optgroup key={skill.id} label={skill.title} style={{ background: "#0b0f19" }}>
                    {skill.children.map(c => (
                      <option key={c.id} value={c.title} style={{ background: "#0b0f19" }}>
                        {c.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}

          {sessionType === "academic" && (
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
                Topic / Chapter Focus
              </label>
              <input
                type="text"
                placeholder={currentTopics[0]?.name || "e.g. SQL JOINs & Normalization 3NF"}
                className="input-field"
                value={selectedTopic}
                onChange={e => setSelectedTopic(e.target.value)}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
              Session Target Goal
            </label>
            <input
              type="text"
              placeholder="e.g. Complete TD Exercise 3 & 4 / Craft ROP chain script"
              className="input-field"
              value={sessionGoal}
              onChange={e => setSessionGoal(e.target.value)}
            />
          </div>
        </div>

        {/* Live Timer Clock Display */}
        <div style={{
          background: "radial-gradient(circle, rgba(0, 242, 254, 0.08) 0%, rgba(11, 15, 25, 0.9) 80%)",
          border: "1px solid rgba(0, 242, 254, 0.2)",
          borderRadius: "16px",
          padding: "24px",
          textAlign: "center",
          marginBottom: "20px"
        }}>
          <div className="mono" style={{ fontSize: "3.2rem", fontWeight: 800, color: "#fff", letterSpacing: "2px", textShadow: "0 0 20px rgba(0, 242, 254, 0.3)" }}>
            {formatTimer(secondsElapsed)}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
            {isActive ? "🔥 High-focus flow state active..." : secondsElapsed > 0 ? "Session paused" : "Ready to focus"}
          </div>

          {/* Timer Controls */}
          <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "16px" }}>
            {!isActive ? (
              <button 
                onClick={handleStartTimer}
                className="btn btn-primary"
                style={{ padding: "8px 22px" }}
              >
                <Play size={16} fill="currentColor" />
                <span>{secondsElapsed > 0 ? "Resume" : "Start"}</span>
              </button>
            ) : (
              <button 
                onClick={handlePauseTimer}
                className="btn btn-secondary"
                style={{ padding: "8px 22px" }}
              >
                <Pause size={16} fill="currentColor" />
                <span>Pause</span>
              </button>
            )}

            {secondsElapsed > 0 && (
              <button 
                onClick={handleResetTimer}
                className="btn btn-secondary"
                style={{ padding: "8px 16px" }}
                title="Reset timer"
              >
                <Square size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Notes & Completion */}
        {secondsElapsed >= 10 && (
          <div style={{ marginBottom: "18px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
              Quick Session Summary / Findings
            </label>
            <textarea
              className="input-field"
              rows={2}
              placeholder="What did you solve or understand? (Saves to session log and workspace)"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>
        )}

        {/* Complete Session Action */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => setIsStudyModalOpen(false)}
          >
            Cancel
          </button>

          <button
            onClick={handleFinishSession}
            disabled={secondsElapsed < 5 || sessionCompleted}
            className="btn btn-primary"
            style={{
              opacity: secondsElapsed < 5 ? 0.6 : 1,
              background: sessionCompleted ? "var(--emerald-academic)" : "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)"
            }}
          >
            <CheckCircle size={16} />
            <span>{sessionCompleted ? "Logged (+XP)!" : "✓ Complete & Award XP"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

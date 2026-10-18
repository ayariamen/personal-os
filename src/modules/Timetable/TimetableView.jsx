// TimetableView.jsx - Editable Weekly University Timetable with 1h30 Slots & TD/TP Trackers

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { 
  Calendar as CalendarIcon, 
  CheckCircle, 
  Clock, 
  Plus, 
  Edit3, 
  Sparkles, 
  AlertCircle,
  X 
} from "lucide-react";

const TIME_SLOTS = [
  "08:00 - 09:30",
  "09:40 - 11:10",
  "11:20 - 12:50",
  "12:50 - 13:15 (Lunch Pause)",
  "13:15 - 14:45",
  "14:55 - 16:25",
  "16:35 - 18:05"
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TimetableView() {
  const { timetableSlots, setTimetableSlots, subjects, toggleTimetableTask, showToast } = useApp();
  
  const [selectedDay, setSelectedDay] = useState("Wednesday");
  const [editingSlot, setEditingSlot] = useState(null);

  const handleSaveSlot = (e) => {
    e.preventDefault();
    setTimetableSlots(prev => prev.map(s => s.id === editingSlot.id ? editingSlot : s));
    showToast("Timetable event updated", "success");
    setEditingSlot(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Top Header */}
      <div className="glass-panel" style={{
        padding: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <CalendarIcon size={26} color="var(--cyan-primary)" />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              University Dynamic Timetable
            </h1>
            <span className="badge badge-cyan">1h30 Sessions • 10m Gaps</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Accurate representation of weekly rotations. Toggle TD / TP exercise completion directly on each card.
          </p>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span className="badge badge-cours">Red = Cours (Theory)</span>
          <span className="badge badge-td">Green = TD (Exercises)</span>
          <span className="badge badge-tp">Blue = TP (Hands-on Labs)</span>
          <span className="badge badge-special">Purple = Cyber / Club</span>
        </div>
      </div>

      {/* Day Selector Pills */}
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "6px" }}>
        {DAYS.map(day => {
          const isSelected = selectedDay === day;
          const daySlotsCount = timetableSlots.filter(s => s.day === day && s.subjectId).length;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 18px",
                borderRadius: "12px",
                fontSize: "0.88rem",
                fontWeight: isSelected ? 800 : 500,
                background: isSelected ? "linear-gradient(135deg, rgba(0, 242, 254, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)" : "rgba(255, 255, 255, 0.04)",
                border: isSelected ? "1px solid var(--cyan-primary)" : "1px solid var(--border-subtle)",
                color: isSelected ? "#fff" : "var(--text-muted)",
                cursor: "pointer",
                boxShadow: isSelected ? "0 0 16px rgba(0, 242, 254, 0.25)" : "none",
                transition: "all 0.2s"
              }}
            >
              <span>{day}</span>
              {daySlotsCount > 0 && (
                <span className="badge" style={{ background: "rgba(255, 255, 255, 0.1)", fontSize: "0.68rem" }}>
                  {daySlotsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Slots List for Selected Day */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {TIME_SLOTS.map(timeStr => {
          if (timeStr.includes("Lunch Pause")) {
            return (
              <div
                key="lunch"
                style={{
                  padding: "10px 18px",
                  borderRadius: "10px",
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px dashed rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  color: "var(--text-dim)",
                  fontSize: "0.78rem"
                }}
              >
                <span>🍱 12:50 → 13:15: Midday Food / Lunch Break (25 minutes)</span>
              </div>
            );
          }

          // Match slot
          const slot = timetableSlots.find(s => s.day === selectedDay && s.time.startsWith(timeStr.split(" - ")[0]));
          const sub = slot?.subjectId ? subjects.find(s => s.id === slot.subjectId) : null;
          const isCours = slot?.format === "COUR";
          const isTD = slot?.format === "TD";
          const isTP = slot?.format === "TP";
          const isFree = !slot || slot.format === "FREE" || !slot.subjectId;

          return (
            <div
              key={timeStr}
              className="glass-panel"
              style={{
                padding: "16px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "14px",
                background: isFree ? "rgba(11, 15, 25, 0.5)" : "var(--bg-surface)",
                borderLeft: `4px solid ${isCours ? "var(--format-cours)" : isTD ? "var(--format-td)" : isTP ? "var(--format-tp)" : "var(--border-subtle)"}`
              }}
            >
              {/* Time & Title */}
              <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                <div className="mono" style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--cyan-primary)", minWidth: "120px" }}>
                  {timeStr}
                </div>

                <div>
                  <div style={{ fontSize: "1.05rem", fontWeight: 700, color: isFree ? "var(--text-muted)" : "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
                    <span>{sub ? sub.name : slot?.note || "Open Study / Cyber Practice Window"}</span>
                    {sub && <span className="badge badge-special" style={{ fontSize: "0.68rem" }}>Coeff {sub.coefficient}</span>}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "2px" }}>
                    {slot?.room ? `${slot.room} • ${slot.teacher || "Faculty"}` : "Autonomous Workspace"}
                  </div>
                </div>
              </div>

              {/* Status, Format Badge & Interactive TD/TP completion */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {isCours && <span className="badge badge-cours">Cours (Theory)</span>}
                
                {isTD && (
                  <button
                    onClick={() => toggleTimetableTask(slot.id, "TD")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 14px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: slot.tdCompleted ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.15)",
                      border: slot.tdCompleted ? "1px solid var(--emerald-academic)" : "1px solid var(--rose-crit)",
                      color: slot.tdCompleted ? "var(--emerald-academic)" : "#fb7185",
                      transition: "all 0.15s"
                    }}
                    title="Click to toggle TD exercises completion status"
                  >
                    <CheckCircle size={14} />
                    <span>TD Exercises: {slot.tdCompleted ? "Completed (Ready)" : "Pending / Incomplete"}</span>
                  </button>
                )}

                {isTP && (
                  <button
                    onClick={() => toggleTimetableTask(slot.id, "TP")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 14px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: slot.tpCompleted ? "rgba(56, 189, 248, 0.2)" : "rgba(245, 158, 11, 0.15)",
                      border: slot.tpCompleted ? "1px solid var(--format-tp)" : "1px solid var(--amber-warn)",
                      color: slot.tpCompleted ? "var(--format-tp)" : "#fbbf24",
                      transition: "all 0.15s"
                    }}
                    title="Click to toggle TP lab completion status"
                  >
                    <CheckCircle size={14} />
                    <span>TP Lab: {slot.tpCompleted ? "Completed" : "Preparation Needed"}</span>
                  </button>
                )}

                {isFree && (
                  <span className="badge" style={{ background: "rgba(255, 255, 255, 0.05)", color: "var(--text-dim)" }}>
                    Free / Self-Study
                  </span>
                )}

                {/* Edit Button */}
                {slot && (
                  <button
                    onClick={() => setEditingSlot(slot)}
                    style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "4px" }}
                    title="Edit timetable event"
                  >
                    <Edit3 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="modal-overlay" onClick={() => setEditingSlot(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "480px", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                Edit Schedule Slot ({editingSlot.day} • {editingSlot.time})
              </h3>
              <button onClick={() => setEditingSlot(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Subject
                </label>
                <select
                  className="input-field"
                  value={editingSlot.subjectId || ""}
                  onChange={e => setEditingSlot({ ...editingSlot, subjectId: e.target.value || null })}
                >
                  <option value="">-- Free / Personal Study --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Format
                </label>
                <select
                  className="input-field"
                  value={editingSlot.format}
                  onChange={e => setEditingSlot({ ...editingSlot, format: e.target.value })}
                >
                  <option value="COUR">Cours (Red)</option>
                  <option value="TD">TD (Green)</option>
                  <option value="TP">TP (Blue)</option>
                  <option value="FREE">Free / Cyber Focus</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Room / Location
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={editingSlot.room || ""}
                  placeholder="e.g. Amphi A / Lab Info 2"
                  onChange={e => setEditingSlot({ ...editingSlot, room: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Custom Note / Objectives
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={editingSlot.note || ""}
                  placeholder="e.g. Prepare exercise 2 beforehand"
                  onChange={e => setEditingSlot({ ...editingSlot, note: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingSlot(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

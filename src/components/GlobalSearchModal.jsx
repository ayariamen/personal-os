// GlobalSearchModal.jsx - Ctrl+K Command Palette & Instant Search

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { Search, GraduationCap, Terminal, FileText, Code, X } from "lucide-react";

export default function GlobalSearchModal() {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    subjects, 
    notes, 
    snippets, 
    ctfs, 
    cyberSkills, 
    setActiveView 
  } = useApp();

  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.toLowerCase().trim();

  // Search results
  const filteredSubjects = q ? subjects.filter(s => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) : [];
  const filteredNotes = q ? notes.filter(n => n.title.toLowerCase().includes(q) || n.tags.some(t => t.toLowerCase().includes(q))) : [];
  const filteredSnippets = q ? snippets.filter(s => s.title.toLowerCase().includes(q) || s.language.toLowerCase().includes(q)) : [];
  const filteredCtfs = q ? ctfs.filter(c => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.platform.toLowerCase().includes(q)) : [];
  const filteredCyber = q ? cyberSkills.flatMap(c => c.children).filter(child => child.title.toLowerCase().includes(q)) : [];

  const handleSelect = (view) => {
    setActiveView(view);
    setIsSearchOpen(false);
  };

  return (
    <div className="modal-overlay" onClick={() => setIsSearchOpen(false)}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: "640px", padding: 0, overflow: "hidden" }}
      >
        {/* Search Input Bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "16px 20px",
          borderBottom: "1px solid var(--border-subtle)",
          background: "rgba(11, 15, 25, 0.95)"
        }}>
          <Search size={20} color="var(--cyan-primary)" />
          <input
            ref={inputRef}
            type="text"
            className="input-field"
            placeholder="Type to search subjects, notes, code snippets, or CTFs..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{ border: "none", background: "transparent", padding: 0, fontSize: "1rem", boxShadow: "none" }}
          />
          <button 
            onClick={() => setIsSearchOpen(false)}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Results Container */}
        <div style={{ maxHeight: "400px", overflowY: "auto", padding: "12px 16px" }}>
          {!q ? (
            <div style={{ padding: "24px 12px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Search across your 12 university subjects, notes, cybersecurity skill tree, code snippets, and CTF challenges.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {/* Subjects */}
              {filteredSubjects.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
                    University Subjects ({filteredSubjects.length})
                  </div>
                  {filteredSubjects.map(sub => (
                    <div 
                      key={sub.id}
                      onClick={() => handleSelect("university")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        marginBottom: "4px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <GraduationCap size={15} color="var(--emerald-academic)" />
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>{sub.name}</span>
                      </div>
                      <span className="badge badge-special" style={{ fontSize: "0.68rem" }}>
                        Coeff {sub.coefficient} • {sub.regime}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Cyber Skills */}
              {filteredCyber.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
                    Cybersecurity Skills ({filteredCyber.length})
                  </div>
                  {filteredCyber.map(skill => (
                    <div 
                      key={skill.id}
                      onClick={() => handleSelect("cyber")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        marginBottom: "4px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Terminal size={15} color="var(--purple-special)" />
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>{skill.title}</span>
                      </div>
                      <span className="mono" style={{ fontSize: "0.75rem", color: "var(--cyan-primary)" }}>
                        {skill.mastery}% Mastery
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* CTF Challenges */}
              {filteredCtfs.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
                    CTF Challenges ({filteredCtfs.length})
                  </div>
                  {filteredCtfs.map(c => (
                    <div 
                      key={c.id}
                      onClick={() => handleSelect("cyber")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        marginBottom: "4px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Terminal size={15} color="#00f2fe" />
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>{c.name}</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>({c.platform})</span>
                      </div>
                      <span className="badge badge-special" style={{ fontSize: "0.68rem" }}>{c.difficulty}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {filteredNotes.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
                    Workspace Notes ({filteredNotes.length})
                  </div>
                  {filteredNotes.map(n => (
                    <div 
                      key={n.id}
                      onClick={() => handleSelect("workspace")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        marginBottom: "4px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <FileText size={15} color="var(--amber-warn)" />
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>{n.title}</span>
                      </div>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{n.category}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Snippets */}
              {filteredSnippets.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
                    Code Snippets ({filteredSnippets.length})
                  </div>
                  {filteredSnippets.map(snip => (
                    <div 
                      key={snip.id}
                      onClick={() => handleSelect("workspace")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        marginBottom: "4px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Code size={15} color="var(--cyan-primary)" />
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff" }}>{snip.title}</span>
                      </div>
                      <span className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{snip.language}</span>
                    </div>
                  ))}
                </div>
              )}

              {filteredSubjects.length === 0 && filteredNotes.length === 0 && filteredSnippets.length === 0 && filteredCtfs.length === 0 && filteredCyber.length === 0 && (
                <div style={{ padding: "20px", textAlign: "center", color: "var(--text-dim)", fontSize: "0.85rem" }}>
                  No matching items found for "{query}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

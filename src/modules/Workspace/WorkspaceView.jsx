// WorkspaceView.jsx - Notion/Obsidian-Style Knowledge Base & Code Snippet Vault

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { 
  BookOpen, 
  Code, 
  Plus, 
  Copy, 
  Check, 
  Tag, 
  Trash2, 
  Edit, 
  ExternalLink,
  Search,
  X
} from "lucide-react";

export default function WorkspaceView() {
  const { notes, setNotes, snippets, setSnippets, subjects, showToast } = useApp();

  const [activeTab, setActiveTab] = useState("notes"); // 'notes' | 'snippets'
  const [selectedNote, setSelectedNote] = useState(notes[0] || null);
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [copiedId, setCopiedId] = useState(null);

  // New Note Modal
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNote, setNewNote] = useState({
    title: "",
    category: "University",
    subjectId: "theorie_graphes",
    tags: "",
    content: ""
  });

  // New Snippet Modal
  const [showSnippetModal, setShowSnippetModal] = useState(false);
  const [newSnippet, setNewSnippet] = useState({
    title: "",
    language: "python",
    category: "Cybersecurity",
    code: ""
  });

  const handleCopyCode = (snippetId, codeText) => {
    navigator.clipboard.writeText(codeText);
    setCopiedId(snippetId);
    showToast("Code copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!newNote.title) return;
    const item = {
      ...newNote,
      id: "note-" + Date.now(),
      tags: newNote.tags.split(",").map(t => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString()
    };
    setNotes(prev => [item, ...prev]);
    setSelectedNote(item);
    setShowNoteModal(false);
    showToast("Note created", "success");
  };

  const handleSaveSnippet = (e) => {
    e.preventDefault();
    if (!newSnippet.title || !newSnippet.code) return;
    const item = {
      ...newSnippet,
      id: "snip-" + Date.now()
    };
    setSnippets(prev => [item, ...prev]);
    setShowSnippetModal(false);
    showToast("Code snippet saved to vault", "success");
  };

  const filteredSnippets = selectedLanguage === "all"
    ? snippets
    : snippets.filter(s => s.language.toLowerCase() === selectedLanguage.toLowerCase());

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "1400px", margin: "0 auto", padding: "24px" }}>
      
      {/* Header */}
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
            <BookOpen size={26} color="var(--amber-warn)" />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              Workspace & Knowledge Vault
            </h1>
            <span className="badge badge-special">Notion / Obsidian Hybrid</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Central repository for academic lecture syntheses, exploit templates, and low-level code snippets.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "10px" }}>
          {activeTab === "notes" ? (
            <button
              onClick={() => setShowNoteModal(true)}
              className="btn btn-primary"
              style={{ padding: "8px 16px" }}
            >
              <Plus size={15} />
              <span>+ New Note</span>
            </button>
          ) : (
            <button
              onClick={() => setShowSnippetModal(true)}
              className="btn btn-primary"
              style={{ padding: "8px 16px" }}
            >
              <Plus size={15} />
              <span>+ New Snippet</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "8px" }}>
        <button
          onClick={() => setActiveTab("notes")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 18px",
            borderRadius: "10px",
            fontSize: "0.85rem",
            fontWeight: activeTab === "notes" ? 700 : 500,
            background: activeTab === "notes" ? "rgba(245, 158, 11, 0.15)" : "transparent",
            border: activeTab === "notes" ? "1px solid var(--amber-warn)" : "1px solid transparent",
            color: activeTab === "notes" ? "#fff" : "var(--text-muted)",
            cursor: "pointer"
          }}
        >
          <BookOpen size={16} />
          <span>Synthesized Notes ({notes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("snippets")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 18px",
            borderRadius: "10px",
            fontSize: "0.85rem",
            fontWeight: activeTab === "snippets" ? 700 : 500,
            background: activeTab === "snippets" ? "rgba(0, 242, 254, 0.15)" : "transparent",
            border: activeTab === "snippets" ? "1px solid var(--cyan-primary)" : "1px solid transparent",
            color: activeTab === "snippets" ? "#fff" : "var(--text-muted)",
            cursor: "pointer"
          }}
        >
          <Code size={16} />
          <span>Code Snippets Vault ({snippets.length})</span>
        </button>
      </div>

      {/* TAB 1: NOTES SECTION (2-Column Layout) */}
      {activeTab === "notes" && (
        <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "20px", minHeight: "550px" }}>
          {/* Notes Sidebar List */}
          <div className="glass-panel" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", padding: "6px" }}>
              All Documents
            </div>
            {notes.map(note => {
              const isSelected = selectedNote?.id === note.id;
              const sub = subjects.find(s => s.id === note.subjectId);
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNote(note)}
                  style={{
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: isSelected ? "rgba(245, 158, 11, 0.15)" : "rgba(255, 255, 255, 0.02)",
                    border: isSelected ? "1px solid var(--amber-warn)" : "1px solid transparent",
                    cursor: "pointer",
                    transition: "all 0.15s"
                  }}
                >
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>
                    {note.title}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    <span>{sub ? sub.code : note.category}</span>
                    <span>•</span>
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}

            {notes.length === 0 && (
              <div style={{ padding: "20px 10px", textAlign: "center", color: "var(--text-dim)", fontSize: "0.8rem" }}>
                No notes yet. Click "+ New Note" above to write your first synthesis.
              </div>
            )}
          </div>

          {/* Note Reader / Editor */}
          {selectedNote ? (
            <div className="glass-panel" style={{ padding: "26px", display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "16px" }}>
                <div>
                  <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#fff", marginBottom: "6px" }}>
                    {selectedNote.title}
                  </h2>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {(selectedNote.tags || []).map((tag, idx) => (
                      <span key={idx} className="badge badge-special" style={{ fontSize: "0.68rem" }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Note Content View */}
              <div style={{
                fontSize: "0.9rem",
                color: "var(--text-main)",
                lineHeight: 1.7,
                whiteSpace: "pre-wrap",
                fontFamily: "var(--font-sans)"
              }}>
                {selectedNote.content}
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "400px", color: "var(--text-muted)", textAlign: "center", padding: "30px" }}>
              <BookOpen size={36} color="var(--amber-warn)" style={{ opacity: 0.6, marginBottom: "12px" }} />
              <div style={{ fontSize: "1rem", fontWeight: 700, color: "#fff", marginBottom: "6px" }}>
                Knowledge Workspace Ready
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--text-dim)", maxWidth: "380px", marginBottom: "16px" }}>
                Synthesize your university courses, exam formulas, and cybersecurity exploit concepts in rich Markdown notes.
              </p>
              <button onClick={() => setShowNoteModal(true)} className="btn btn-primary" style={{ fontSize: "0.82rem" }}>
                <Plus size={14} />
                <span>Create Your First Note</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CODE SNIPPET VAULT */}
      {activeTab === "snippets" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Language filter bar */}
          <div style={{ display: "flex", gap: "8px", overflowX: "auto" }}>
            {["all", "python", "c", "cpp", "sql", "assembly"].map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className="badge mono"
                style={{
                  padding: "6px 14px",
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  background: selectedLanguage === lang ? "rgba(0, 242, 254, 0.2)" : "rgba(255, 255, 255, 0.05)",
                  border: selectedLanguage === lang ? "1px solid var(--cyan-primary)" : "1px solid var(--border-subtle)",
                  color: selectedLanguage === lang ? "#fff" : "var(--text-muted)"
                }}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Snippet Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(480px, 1fr))", gap: "20px" }}>
            {filteredSnippets.length === 0 && (
              <div style={{ gridColumn: "1 / -1", padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", background: "rgba(255, 255, 255, 0.02)", borderRadius: "12px", border: "1px dashed var(--border-subtle)" }}>
                <Code size={30} color="var(--cyan-primary)" style={{ margin: "0 auto 10px", display: "block", opacity: 0.7 }} />
                <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>
                  Code Vault is Ready
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-dim)", maxWidth: "420px", margin: "0 auto 14px" }}>
                  Save your C shellcodes, pwntools exploit scripts, SQL queries, or algorithm implementations here for quick one-click copying.
                </p>
                <button onClick={() => setShowSnippetModal(true)} className="btn btn-primary" style={{ fontSize: "0.8rem", padding: "8px 16px" }}>
                  <Plus size={14} />
                  <span>+ Add First Code Snippet</span>
                </button>
              </div>
            )}
            {filteredSnippets.map(snip => (
              <div key={snip.id} className="glass-panel" style={{ overflow: "hidden" }}>
                {/* Snippet Header */}
                <div style={{
                  padding: "12px 18px",
                  background: "rgba(11, 15, 25, 0.85)",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}>
                  <div>
                    <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#fff" }}>
                      {snip.title}
                    </div>
                    <div className="mono" style={{ fontSize: "0.72rem", color: "var(--cyan-primary)" }}>
                      {snip.language.toUpperCase()} • {snip.category}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopyCode(snip.id, snip.code)}
                    className="btn btn-secondary"
                    style={{ padding: "6px 12px", fontSize: "0.75rem" }}
                  >
                    {copiedId === snip.id ? (
                      <>
                        <Check size={14} color="var(--emerald-academic)" />
                        <span style={{ color: "var(--emerald-academic)" }}>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Snippet Code block */}
                <pre style={{
                  padding: "16px 20px",
                  margin: 0,
                  background: "#080c14",
                  overflowX: "auto",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.82rem",
                  color: "#cbd5e1",
                  lineHeight: 1.6
                }}>
                  <code>{snip.code}</code>
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {showNoteModal && (
        <div className="modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "600px", padding: "26px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
                Create Knowledge Note
              </h3>
              <button onClick={() => setShowNoteModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveNote} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dijkstra vs Bellman-Ford Shortest Path"
                  className="input-field"
                  value={newNote.title}
                  onChange={e => setNewNote({ ...newNote, title: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={newNote.category}
                    onChange={e => setNewNote({ ...newNote, category: e.target.value })}
                  >
                    <option value="University">University</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="General Tech">General Tech</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Linked Subject
                  </label>
                  <select
                    className="input-field"
                    value={newNote.subjectId}
                    onChange={e => setNewNote({ ...newNote, subjectId: e.target.value })}
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Algorithms, Graphs, Exam Prep"
                  className="input-field"
                  value={newNote.tags}
                  onChange={e => setNewNote({ ...newNote, tags: e.target.value })}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Content / Markdown *
                </label>
                <textarea
                  required
                  rows={8}
                  placeholder="# Lecture Notes..."
                  className="input-field"
                  value={newNote.content}
                  onChange={e => setNewNote({ ...newNote, content: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowNoteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Snippet Modal */}
      {showSnippetModal && (
        <div className="modal-overlay" onClick={() => setShowSnippetModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "600px", padding: "26px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>
                Save Code Snippet to Vault
              </h3>
              <button onClick={() => setShowSnippetModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSnippet} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. x86_64 ROP Chain Exploit Template"
                  className="input-field"
                  value={newSnippet.title}
                  onChange={e => setNewSnippet({ ...newSnippet, title: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Language
                  </label>
                  <select
                    className="input-field"
                    value={newSnippet.language}
                    onChange={e => setNewSnippet({ ...newSnippet, language: e.target.value })}
                  >
                    <option value="python">Python</option>
                    <option value="c">C</option>
                    <option value="cpp">C++</option>
                    <option value="sql">SQL</option>
                    <option value="assembly">Assembly</option>
                    <option value="bash">Bash</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={newSnippet.category}
                    onChange={e => setNewSnippet({ ...newSnippet, category: e.target.value })}
                  >
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="University">University</option>
                    <option value="General Utility">General Utility</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>
                  Code *
                </label>
                <textarea
                  required
                  rows={8}
                  placeholder="// Paste code here..."
                  className="input-field mono"
                  value={newSnippet.code}
                  onChange={e => setNewSnippet({ ...newSnippet, code: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowSnippetModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Snippet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

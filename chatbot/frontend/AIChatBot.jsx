// AIChatBot.jsx - Aegis Coach with Clear Interface on Open and History Archive Storage
// Stored elsewhere: Past conversations are preserved in an Archive Drawer (AEGIS_COPILOT_ARCHIVES_V1)

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useApp } from "../../src/context/AppContext";
import { queryCopilot } from "./copilotEngine";
import {
  checkBackendHealth,
  sendChatMessage,
  buildClientContext,
  resetConversation,
} from "./apiService";
import MarkdownRenderer from "./MarkdownRenderer";
import { AegisDeltaLogo } from "../../src/components/Navigation";
import {
  X,
  Send,
  Bot,
  RotateCcw,
  ArrowRight,
  History,
  Plus,
  Trash2,
  Search,
  MessageSquare,
  Clock,
  Download,
} from "lucide-react";

const ARCHIVE_STORAGE_KEY = "AEGIS_COPILOT_ARCHIVES_V1";
const LEGACY_STORAGE_KEY = "AEGIS_COPILOT_CHAT_HISTORY_V1";

const SUGGESTION_CHIPS = [
  "Plan my study week",
  "Explain buffer overflows",
  "Review my CTF progress",
  "Help with my CV",
];

// Helper: load archives from localStorage
function getStoredArchives() {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Could not parse archives from localStorage", e);
  }
  return [];
}

// Helper: save archives to localStorage
function persistArchives(archives) {
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archives));
  } catch (e) {
    console.warn("Could not persist archives", e);
  }
}

// Helper: format a list of messages into an archived session
function formatSession(messages, existingId = null, existingCreatedAt = null) {
  const validMsgs = (messages || []).filter(
    (m) => (m.content || m.text) && (m.content || m.text).trim().length > 0
  );
  if (validMsgs.length === 0) return null;

  const firstUser = validMsgs.find((m) => m.role === "user" || m.sender === "user");
  const rawTitle = firstUser ? (firstUser.content || firstUser.text).trim() : "Cybersecurity & Study Session";
  const title = rawTitle.length > 55 ? rawTitle.slice(0, 52) + "..." : rawTitle;

  const firstBot = validMsgs.find((m) => m.role === "assistant" || m.sender === "assistant");
  const botPreview = firstBot ? (firstBot.content || firstBot.text).trim().slice(0, 120) : "";

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return {
    id: existingId || `session_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    preview: botPreview,
    createdAt: existingCreatedAt || now.toISOString(),
    updatedAt: now.toISOString(),
    formattedDate: `${dateStr} • ${timeStr}`,
    messageCount: validMsgs.length,
    messages: validMsgs,
  };
}

export default function AIChatBot() {
  const appState = useApp();
  const { isCopilotOpen, setIsCopilotOpen } = appState;

  // Archives state (Past conversations stored elsewhere)
  const [archives, setArchives] = useState(() => {
    let initialArchives = getStoredArchives();

    // Migrate any legacy chat history into archives on first run so no user data is lost
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacyMsgs = JSON.parse(legacyRaw);
        if (Array.isArray(legacyMsgs) && legacyMsgs.length > 0) {
          const sanitized = legacyMsgs
            .map((m) => ({
              id: m.id || `m-${Date.now()}-${Math.random()}`,
              role: m.role || (m.sender === "user" ? "user" : "assistant"),
              content: m.content || m.text || "",
              timestamp: m.timestamp || "",
              actions: m.actions || [],
            }))
            .filter((m) => m.content.trim().length > 0);

          if (sanitized.length > 0) {
            const legacySession = formatSession(sanitized);
            if (legacySession) {
              initialArchives = [legacySession, ...initialArchives.filter((a) => a.id !== legacySession.id)];
              persistArchives(initialArchives);
            }
          }
        }
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Could not migrate legacy chat", e);
    }

    return initialArchives;
  });

  // Active chat session state: starts CLEAR every time
  const [messages, setMessages] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [sessionCreatedAt, setSessionCreatedAt] = useState(null);

  // View state: 'chat' | 'history'
  const [viewMode, setViewMode] = useState("chat");
  const [searchQuery, setSearchQuery] = useState("");

  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hoveredMsgId, setHoveredMsgId] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Backend connection state
  const [backendStatus, setBackendStatus] = useState({
    healthy: null,
    provider: "ollama",
    model: "qwen2.5:3b",
  });

  const pollBackendHealth = useCallback(async () => {
    const result = await checkBackendHealth();
    setBackendStatus((prev) => ({ ...prev, ...result }));
  }, []);

  useEffect(() => {
    pollBackendHealth();
    const interval = setInterval(pollBackendHealth, 15_000);
    return () => clearInterval(interval);
  }, [pollBackendHealth]);

  // Sync session to archives whenever messages change (if non-empty)
  const saveSessionToArchive = useCallback(
    (currentMsgs, curSessionId, curCreatedAt) => {
      const valid = (currentMsgs || []).filter(
        (m) => (m.content || m.text) && (m.content || m.text).trim().length > 0
      );
      if (valid.length === 0) return null;

      const formatted = formatSession(valid, curSessionId, curCreatedAt);
      if (!formatted) return null;

      setArchives((prev) => {
        const existingIndex = prev.findIndex((s) => s.id === formatted.id);
        let next;
        if (existingIndex >= 0) {
          next = [...prev];
          next[existingIndex] = formatted;
        } else {
          next = [formatted, ...prev];
        }
        persistArchives(next);
        return next;
      });

      return formatted;
    },
    []
  );

  // Scroll to bottom
  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Reset to clean chat view when opening modal
  useEffect(() => {
    if (isCopilotOpen) {
      setViewMode("chat");
      scrollToBottom("auto");
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isCopilotOpen]);

  useEffect(() => {
    if (isCopilotOpen && viewMode === "chat") {
      scrollToBottom("smooth");
    }
  }, [messages, isTyping, isCopilotOpen, viewMode]);

  // Auto-grow textarea
  const handleTextareaChange = (e) => {
    setInputMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  // Start fresh clear chat
  const handleNewChat = () => {
    if (messages.length > 0) {
      saveSessionToArchive(messages, activeSessionId, sessionCreatedAt);
    }
    setMessages([]);
    setActiveSessionId(null);
    setSessionCreatedAt(null);
    setInputMessage("");
    resetConversation();
    setViewMode("chat");
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  // Close modal and guarantee a clean interface next time
  const handleCloseModal = () => {
    if (messages.length > 0) {
      saveSessionToArchive(messages, activeSessionId, sessionCreatedAt);
    }
    setMessages([]);
    setActiveSessionId(null);
    setSessionCreatedAt(null);
    resetConversation();
    setViewMode("chat");
    setIsCopilotOpen(false);
  };

  // Global Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isCopilotOpen) {
        handleCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCopilotOpen, messages, activeSessionId, sessionCreatedAt]);

  // Open an archived session to review or continue
  const handleOpenArchivedSession = (session) => {
    if (messages.length > 0 && activeSessionId !== session.id) {
      saveSessionToArchive(messages, activeSessionId, sessionCreatedAt);
    }
    setMessages(session.messages || []);
    setActiveSessionId(session.id);
    setSessionCreatedAt(session.createdAt);
    setViewMode("chat");
    setTimeout(() => scrollToBottom("auto"), 50);
  };

  // Delete an archived session
  const handleDeleteSession = (sessionId, e) => {
    e.stopPropagation();
    setArchives((prev) => {
      const next = prev.filter((s) => s.id !== sessionId);
      persistArchives(next);
      return next;
    });
    if (activeSessionId === sessionId) {
      setMessages([]);
      setActiveSessionId(null);
      setSessionCreatedAt(null);
      resetConversation();
    }
  };

  // Clear all archives
  const handleClearAllArchives = () => {
    if (window.confirm("Are you sure you want to delete all saved conversations?")) {
      setArchives([]);
      persistArchives([]);
      setMessages([]);
      setActiveSessionId(null);
      setSessionCreatedAt(null);
      resetConversation();
    }
  };

  // Export all archives as JSON
  const handleExportArchives = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(archives, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `aegis-coach-history-${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.warn("Export failed", e);
    }
  };

  // Sending a chat message
  const handleSendMessage = async (textToSend) => {
    const prompt = (textToSend || inputMessage).trim();
    if (!prompt || isTyping) return;

    // Ensure we have an active session id & timestamp
    let curSessionId = activeSessionId;
    let curCreatedAt = sessionCreatedAt;
    if (!curSessionId) {
      curSessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      curCreatedAt = new Date().toISOString();
      setActiveSessionId(curSessionId);
      setSessionCreatedAt(curCreatedAt);
    }

    const userTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt,
      timestamp: userTimestamp,
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages(updatedWithUser);
    setInputMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setIsTyping(true);

    try {
      const clientCtx = buildClientContext(appState);
      const response = await sendChatMessage(prompt, clientCtx);

      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const replyText = response?.text || response?.reply || "";

      if (!replyText.trim()) {
        throw new Error("Empty response received from backend");
      }

      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        actions: response.actions || [],
        timestamp: botTimestamp,
        offlineFallback: response.source === "mock" || response.source === "offline",
      };

      const finalMessages = [...updatedWithUser, assistantMsg];
      setMessages(finalMessages);
      saveSessionToArchive(finalMessages, curSessionId, curCreatedAt);
    } catch (err) {
      console.warn("Backend chat failed, falling back to local copilot engine", err);
      const localResult = queryCopilot(prompt, appState);
      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const fallbackMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: localResult.text || "Hello! I am Aegis Coach, ready to assist with your study and cybersecurity goals.",
        actions: localResult.actions || [],
        timestamp: botTimestamp,
        offlineFallback: true,
      };

      const finalMessages = [...updatedWithUser, fallbackMsg];
      setMessages(finalMessages);
      saveSessionToArchive(finalMessages, curSessionId, curCreatedAt);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Filter archives by search
  const filteredArchives = useMemo(() => {
    if (!searchQuery.trim()) return archives;
    const q = searchQuery.toLowerCase();
    return archives.filter(
      (s) =>
        (s.title && s.title.toLowerCase().includes(q)) ||
        (s.preview && s.preview.toLowerCase().includes(q))
    );
  }, [archives, searchQuery]);

  if (!isCopilotOpen) return null;

  return (
    <div className="chat-modal-backdrop" onClick={handleCloseModal}>
      <div
        className="chat-modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Aegis Coach"
      >
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-left">
            <AegisDeltaLogo size={20} glow={false} />
            <span className="chat-header-title">Aegis Coach</span>
            <div
              className={`chat-status-dot ${backendStatus.healthy ? "online" : "offline"}`}
              title={backendStatus.healthy ? "Backend AI Online" : "Local Engine Fallback"}
            />
          </div>

          <div className="chat-header-controls">
            {/* View Mode Toggle: Chat vs History */}
            <button
              className={`chat-pill-btn ${viewMode === "chat" ? "active" : ""}`}
              onClick={() => setViewMode("chat")}
              title="Current conversation"
            >
              <MessageSquare size={13} />
              <span>Chat</span>
            </button>

            <button
              className={`chat-pill-btn ${viewMode === "history" ? "active" : ""}`}
              onClick={() => setViewMode("history")}
              title="Browse past conversations"
            >
              <History size={13} />
              <span>History</span>
              {archives.length > 0 && <span className="chat-badge-count">{archives.length}</span>}
            </button>

            {/* New Chat Button */}
            <button
              className="chat-pill-btn"
              onClick={handleNewChat}
              title="Start a new clear conversation"
            >
              <Plus size={13} />
              <span>New</span>
            </button>

            {/* Close Button */}
            <button
              className="chat-close-btn"
              onClick={handleCloseModal}
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* View 1: History / Archive Drawer */}
        {viewMode === "history" ? (
          <div className="chat-history-view">
            <div className="chat-history-toolbar">
              <div className="chat-history-search-wrap">
                <Search size={14} className="chat-history-search-icon" />
                <input
                  type="text"
                  placeholder="Filter past chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="chat-history-search-input"
                />
              </div>

              {archives.length > 0 && (
                <>
                  <button
                    className="chat-pill-btn"
                    onClick={handleExportArchives}
                    title="Export past conversations as JSON"
                  >
                    <Download size={13} />
                    <span>Export</span>
                  </button>

                  <button
                    className="chat-pill-btn"
                    onClick={handleClearAllArchives}
                    title="Clear all saved history"
                    style={{ color: "#ef4444" }}
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>

            {filteredArchives.length === 0 ? (
              <div className="chat-history-empty">
                <div className="chat-history-empty-icon">
                  <MessageSquare size={22} />
                </div>
                <h4 style={{ color: "#ffffff", fontSize: "0.88rem", fontWeight: 600 }}>
                  {searchQuery ? "No matching conversations" : "No past chats yet"}
                </h4>
                <p style={{ color: "#64748b", fontSize: "0.75rem", maxWidth: "320px", lineHeight: 1.45 }}>
                  {searchQuery
                    ? "Try adjusting your search terms to find past discussions."
                    : "When you chat with Aegis Coach and start a new chat or close the window, discussions are safely archived here."}
                </p>
                <button
                  className="chat-pill-btn active"
                  onClick={handleNewChat}
                  style={{ marginTop: "8px" }}
                >
                  <Plus size={13} />
                  <span>Start a New Chat</span>
                </button>
              </div>
            ) : (
              <div className="chat-history-list">
                {filteredArchives.map((session) => (
                  <div key={session.id} className="chat-history-item">
                    <div
                      className="chat-history-item-main"
                      onClick={() => handleOpenArchivedSession(session)}
                    >
                      <div className="chat-history-item-title">{session.title}</div>
                      <div className="chat-history-item-meta">
                        <Clock size={11} />
                        <span>{session.formattedDate}</span>
                        <span>•</span>
                        <span>{session.messageCount} messages</span>
                      </div>
                      {session.preview && (
                        <div className="chat-history-item-preview">{session.preview}</div>
                      )}
                    </div>

                    <div className="chat-history-actions">
                      <button
                        className="chat-history-btn-open"
                        onClick={() => handleOpenArchivedSession(session)}
                        title="Open and resume this conversation"
                      >
                        <MessageSquare size={12} />
                        <span>Open</span>
                      </button>
                      <button
                        className="chat-history-btn-del"
                        onClick={(e) => handleDeleteSession(session.id, e)}
                        title="Delete conversation"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* View 2: Active Chat */
          <>
            <div className="chat-messages-area">
              {/* Resumed Session Banner */}
              {activeSessionId && (
                <div className="chat-session-banner">
                  <span>
                    Viewing saved session:{" "}
                    <strong className="chat-session-banner-title">
                      {archives.find((s) => s.id === activeSessionId)?.title || "Archived Chat"}
                    </strong>
                  </span>
                  <button onClick={handleNewChat} className="chat-pill-btn">
                    <Plus size={12} />
                    <span>Start Fresh</span>
                  </button>
                </div>
              )}

              {messages.length === 0 ? (
                /* Clear Empty State on Open */
                <div className="chat-empty-state">
                  <div className="chat-empty-avatar">
                    <Bot size={24} color="#38bdf8" />
                  </div>
                  <h3 className="chat-empty-greeting">
                    Hello Ayariamen! I am Aegis Coach, your AI cybersecurity and academic mentor.
                  </h3>
                  <p className="chat-empty-subtitle">
                    Ask me anything about your university modules, study schedule, or CTF challenges.
                  </p>

                  <div className="chat-chips-grid">
                    {SUGGESTION_CHIPS.map((chip, idx) => (
                      <button
                        key={idx}
                        className="chat-suggestion-chip"
                        onClick={() => handleSendMessage(chip)}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <p
                    style={{
                      fontSize: "0.7rem",
                      color: "#64748b",
                      marginTop: "22px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <History size={12} />
                    <span>Previous chats are automatically preserved in your History tab.</span>
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user" || msg.sender === "user";
                  const text = msg.content || msg.text || "";
                  const isHovered = hoveredMsgId === msg.id;

                  if (!text.trim()) return null;

                  return (
                    <div
                      key={msg.id}
                      className={`chat-message-row ${isUser ? "user" : "assistant"}`}
                      onMouseEnter={() => setHoveredMsgId(msg.id)}
                      onMouseLeave={() => setHoveredMsgId(null)}
                    >
                      {!isUser && (
                        <div className="coach-avatar-small">
                          <AegisDeltaLogo size={14} glow={false} />
                        </div>
                      )}

                      <div className="chat-bubble-wrap">
                        <div className={`chat-bubble ${isUser ? "user" : "assistant"}`}>
                          {isUser ? (
                            <span>{text}</span>
                          ) : (
                            <div>
                              <MarkdownRenderer content={text} />
                              {/* Action suggestion chips */}
                              {msg.actions && msg.actions.length > 0 && (
                                <div
                                  style={{
                                    display: "flex",
                                    gap: "6px",
                                    flexWrap: "wrap",
                                    marginTop: "10px",
                                  }}
                                >
                                  {msg.actions.map((act, idx) => (
                                    <button
                                      key={idx}
                                      onClick={() => handleSendMessage(act.query || act.label)}
                                      style={{
                                        background: "rgba(56, 189, 248, 0.12)",
                                        border: "1px solid rgba(56, 189, 248, 0.3)",
                                        color: "#38bdf8",
                                        borderRadius: "14px",
                                        padding: "3px 10px",
                                        fontSize: "0.72rem",
                                        cursor: "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "4px",
                                        transition: "all 0.15s ease",
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.background = "rgba(56, 189, 248, 0.25)";
                                        e.currentTarget.style.color = "#ffffff";
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.background = "rgba(56, 189, 248, 0.12)";
                                        e.currentTarget.style.color = "#38bdf8";
                                      }}
                                    >
                                      <span>{act.label}</span>
                                      <ArrowRight size={10} />
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <span className={`chat-timestamp ${isHovered ? "visible" : ""}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Three-dot typing indicator */}
              {isTyping && (
                <div className="chat-message-row assistant">
                  <div className="coach-avatar-small">
                    <AegisDeltaLogo size={14} glow={false} />
                  </div>
                  <div className="chat-typing-bubble">
                    <span className="typing-dot dot-1" />
                    <span className="typing-dot dot-2" />
                    <span className="typing-dot dot-3" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="chat-input-container">
              <div className="chat-input-pill">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputMessage}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Aegis Coach anything... (Enter to send, Shift+Enter for newline)"
                  className="chat-textarea"
                />
                <button
                  className="chat-send-btn"
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || isTyping}
                  aria-label="Send"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

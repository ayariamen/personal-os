// AIChatBot.jsx - Hybrid AI Copilot Widget for Aegis Personal OS
// Backend-first (FastAPI + Ollama) with graceful offline fallback to local engine

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useApp } from "../context/AppContext";
import { queryCopilot } from "../utils/copilotEngine";
import {
  checkBackendHealth,
  sendChatMessage,
  buildClientContext,
  resetConversation,
  invalidateHealthCache,
} from "../utils/apiService";
import MarkdownRenderer from "./MarkdownRenderer";
import {
  Bot,
  Sparkles,
  X,
  Send,
  Trash2,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Terminal,
  GraduationCap,
  Calendar,
  Target,
  Zap,
  ArrowRight,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";

const CHAT_STORAGE_KEY = "AEGIS_COPILOT_CHAT_HISTORY_V1";

const QUICK_ACTIONS = [
  { id: "study-rec", label: "Study recommendation", icon: Zap, prompt: "What should I study right now?" },
  { id: "gpa-sim", label: "Academic summary", icon: GraduationCap, prompt: "Show my academic performance and GPA summary" },
  { id: "td-audit", label: "Next TD deadline", icon: Calendar, prompt: "Show me incomplete TD sheets and deadlines" },
  { id: "lab-tp", label: "When is my next lab?", icon: Terminal, prompt: "When is my next lab?" },
  { id: "pwn-road", label: "PWN Roadmap", icon: ShieldCheck, prompt: "What is the Binary Exploitation roadmap?" },
  { id: "goals-rev", label: "Daily goals review", icon: Target, prompt: "Review my daily and weekly goals" },
  { id: "gdb-cheat", label: "GDB & pwntools", icon: Terminal, prompt: "Show pwntools exploit template and GDB commands" },
  { id: "tomorrow", label: "Tomorrow's schedule", icon: Calendar, prompt: "What's my schedule tomorrow?" }
];

export default function AIChatBot() {
  const appState = useApp();
  const { 
    setActiveView, 
    setIsStudyModalOpen, 
    showToast,
    subjects = [],
    timetableSlots = [],
    goals = {},
    streak = { currentDays: 0 },
    xp = { totalXP: 0 },
    isCopilotOpen,
    setIsCopilotOpen
  } = appState;

  const [localIsOpen, setLocalIsOpen] = useState(false);
  const isOpen = isCopilotOpen !== undefined ? isCopilotOpen : localIsOpen;
  const setIsOpen = setIsCopilotOpen || setLocalIsOpen;

  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnreadAlert, setHasUnreadAlert] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Compute number of pending incomplete items for badge
  const pendingTDCount = subjects.filter(
    s => s.tdStatus && s.tdStatus.completedSheets < s.tdStatus.totalSheets
  ).length;
  const pendingGoalsCount = (goals.daily || []).filter(g => !g.completed).length;
  const alertBadgeCount = pendingTDCount + pendingGoalsCount;

  // Backend connection state
  const [backendStatus, setBackendStatus] = useState({
    healthy: null, // null = checking, true = online, false = offline
    provider: "ollama",
    model: "qwen2.5:3b",
  });

  // Poll backend health
  const pollBackendHealth = useCallback(async () => {
    const result = await checkBackendHealth();
    setBackendStatus(prev => ({ ...prev, ...result }));
  }, []);

  useEffect(() => {
    pollBackendHealth();
    const interval = setInterval(pollBackendHealth, 15_000);
    return () => clearInterval(interval);
  }, [pollBackendHealth]);

  // Initial welcome greeting (dynamic — backend vs offline)
  const getInitialGreeting = () => ({
    id: "msg-welcome",
    sender: "assistant",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    text: `### 🛡️ Aegis AI Copilot — Online

Connected to your live **Aegis Personal OS** environment.

- **University Engine**: **12 Modules Tracked** • Official Divisor: \`15.5\`
- **Pending Tasks**: **${pendingTDCount} incomplete TD sheets** • **${pendingGoalsCount} open daily goals**
- **Focus Streak**: 🔥 **${streak.currentDays} Days** • **${xp.totalXP} System XP**
- **Cyber Focus**: **Binary Exploitation (PWN)** & x86_64 Low-Level Systems

*Backend AI (Ollama) will be used when available — otherwise falls back to local engine.*`,
    actions: [
      { label: "Study recommendation", action: "ask", query: "What should I study right now?" },
      { label: "Academic summary", action: "ask", query: "Show my academic performance and GPA summary" },
      { label: "PWN Roadmap", action: "ask", query: "What is the Binary Exploitation roadmap?" }
    ]
  });

  // Load chat history from localStorage
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read saved chat history:", e);
    }
    return [getInitialGreeting()];
  });

  // Save to localStorage when messages update
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn("Could not persist chat history:", e);
    }
  }, [messages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setHasUnreadAlert(false);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Global Keyboard Shortcut: Ctrl + J or Cmd + J
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Dispatch prompt — tries backend first, falls back to offline engine
  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isTyping) return;

    setInputMessage("");

    const userMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      await new Promise(r => setTimeout(r, 120));

      let response;
      let usedBackend = false;

      // ── Try Backend (FastAPI + Ollama) ──────────────────────────────────
      if (backendStatus.healthy === true || backendStatus.healthy === null) {
        try {
          const clientCtx = buildClientContext(appState);
          const backendRes = await sendChatMessage(query, clientCtx);
          response = {
            text: backendRes.text,
            actions: backendRes.actions || []
          };
          usedBackend = true;
          // Mark backend as healthy
          setBackendStatus(prev => ({ ...prev, healthy: true }));
        } catch (backendErr) {
          console.warn("[AICopilot] Backend unavailable, falling back to offline engine:", backendErr.message);
          invalidateHealthCache();
          setBackendStatus(prev => ({ ...prev, healthy: false }));
          // Fall through to offline engine
        }
      }

      // ── Offline Fallback (Local Heuristics Engine) ──────────────────────
      if (!usedBackend) {
        response = await queryCopilot({ query, appState, provider: "offline" });
        response._offline = true;
      }

      const assistantMessage = {
        id: "ai-" + Date.now(),
        sender: "assistant",
        text: response.text,
        actions: response.actions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        _offline: response._offline || false
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: "err-" + Date.now(),
          sender: "assistant",
          text: `⚠️ **Engine Error**: ${err.message || "Something went wrong. Please try again."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle Quick Action Chip Click
  const handleChipClick = (prompt) => {
    handleSendMessage(prompt);
  };

  // Handle Action Button Click from message
  const handleActionClick = (action) => {
    if (action.view) {
      setActiveView(action.view);
      showToast(`Navigated to ${action.view.toUpperCase()}`, "info");
    } else if (action.action === "start-study") {
      setIsStudyModalOpen(true);
      showToast("Opened Focus Study Session", "info");
    } else if (action.action === "ask" && action.query) {
      handleSendMessage(action.query);
    }
  };

  // Clear Chat History & reset backend conversation
  const handleClearHistory = () => {
    resetConversation();
    setMessages([getInitialGreeting()]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
    showToast("Copilot chat history cleared", "info");
  };

  return (
    <>
      {/* Floating Launcher Button (Bottom-Right Corner) */}
      {!isOpen && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 950
        }}>
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open Aegis AI Copilot"
            className="copilot-launcher-pulse"
            title="Aegis AI Copilot • Offline (Ctrl+J)"
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #00f2fe 0%, #a855f7 100%)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              color: "#070a12",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              position: "relative",
              transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease",
              outline: "none"
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08) translateY(-2px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1) translateY(0)")}
          >
            <Bot size={28} strokeWidth={2.4} />

            {/* Notification Badge */}
            {alertBadgeCount > 0 && hasUnreadAlert && (
              <span style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                background: "#f43f5e",
                color: "#ffffff",
                fontSize: "0.7rem",
                fontWeight: 800,
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid #070a12",
                boxShadow: "0 0 8px rgba(244, 63, 94, 0.8)"
              }}>
                {alertBadgeCount > 9 ? "9+" : alertBadgeCount}
              </span>
            )}

            {/* Pulsing Status Dot */}
            <span style={{
              position: "absolute",
              bottom: "4px",
              right: "4px",
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#10b981",
              border: "1.5px solid #070a12",
              boxShadow: "0 0 6px #10b981"
            }} />
          </button>
        </div>
      )}

      {/* Floating Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Aegis AI Copilot"
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            zIndex: 1050,
            width: isExpanded ? "min(720px, calc(100vw - 32px))" : "min(440px, calc(100vw - 32px))",
            height: isExpanded ? "min(760px, calc(100vh - 40px))" : "min(620px, calc(100vh - 40px))",
            background: "rgba(11, 15, 25, 0.94)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(0, 242, 254, 0.28)",
            borderRadius: "20px",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 242, 254, 0.15)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            animation: "scaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
            transition: "width 0.25s ease, height 0.25s ease"
          }}
        >
          {/* Header Bar */}
          <div style={{
            padding: "12px 18px",
            background: "rgba(17, 24, 39, 0.85)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #00f2fe 0%, #a855f7 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#070a12",
                boxShadow: "0 0 12px rgba(0, 242, 254, 0.4)"
              }}>
                <Bot size={20} strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#ffffff", letterSpacing: "-0.01em" }}>
                    Aegis AI Coach
                  </span>
                  {backendStatus.healthy === true && (
                    <span className="badge badge-cyan" style={{ fontSize: "0.65rem", padding: "2px 7px" }}>
                      {backendStatus.model || "Ollama"}
                    </span>
                  )}
                  {backendStatus.healthy === false && (
                    <span style={{ fontSize: "0.65rem", padding: "2px 7px", background: "rgba(251,191,36,0.15)", color: "#fbbf24", borderRadius: "4px", border: "1px solid rgba(251,191,36,0.3)" }}>
                      Offline Mode
                    </span>
                  )}
                  {backendStatus.healthy === null && (
                    <span style={{ fontSize: "0.65rem", padding: "2px 7px", background: "rgba(148,163,184,0.1)", color: "var(--text-muted)", borderRadius: "4px", border: "1px solid rgba(148,163,184,0.2)" }}>
                      Connecting...
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  {backendStatus.healthy === true ? (
                    <>
                      <Wifi size={10} color="#10b981" />
                      <span style={{ color: "#10b981" }}>Backend AI Online</span>
                      <span>•</span>
                      <span>{backendStatus.provider || "Ollama"}</span>
                    </>
                  ) : backendStatus.healthy === false ? (
                    <>
                      <WifiOff size={10} color="#fbbf24" />
                      <span style={{ color: "#fbbf24" }}>Local Engine Active</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={10} style={{ animation: "spin 1s linear infinite" }} />
                      <span>Probing backend...</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Window Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              {/* Clear History */}
              <button
                onClick={handleClearHistory}
                title="Clear Chat History"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.15s, background 0.15s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#f43f5e"; e.currentTarget.style.background = "rgba(244, 63, 94, 0.1)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "transparent"; }}
              >
                <Trash2 size={16} />
              </button>

              {/* Maximize / Resize */}
              <button
                onClick={() => setIsExpanded(prev => !prev)}
                title={isExpanded ? "Collapse Window" : "Expand Window"}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.15s, background 0.15s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#ffffff"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "transparent"; }}
              >
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize Copilot (Esc)"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.15s, background 0.15s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#ffffff"; e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "transparent"; }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Quick-Action Chips Bar */}
          <div style={{
            display: "flex",
            gap: "8px",
            padding: "8px 14px",
            background: "rgba(15, 22, 39, 0.7)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            overflowX: "auto",
            whiteSpace: "nowrap"
          }}
          className="chat-bubble-scroll"
          >
            {QUICK_ACTIONS.map(action => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => handleChipClick(action.prompt)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "5px 11px",
                    borderRadius: "999px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "var(--text-main)",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0, 242, 254, 0.15)";
                    e.currentTarget.style.borderColor = "rgba(0, 242, 254, 0.4)";
                    e.currentTarget.style.color = "var(--cyan-primary)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                    e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                    e.currentTarget.style.color = "var(--text-main)";
                  }}
                >
                  <Icon size={12} color="var(--cyan-primary)" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>

          {/* Messages Scroll Area */}
          <div 
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            }}
            className="chat-bubble-scroll"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === "user";

              return (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isUser ? "flex-end" : "flex-start",
                    maxWidth: "100%"
                  }}
                >
                  {/* Sender Badge & Time */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "4px",
                    fontSize: "0.7rem",
                    color: "var(--text-dim)",
                    padding: "0 4px"
                  }}>
                    <span>{isUser ? "You (Operator)" : "Aegis AI Copilot"}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Message Bubble */}
                  <div
                    style={{
                      maxWidth: isUser ? "85%" : "100%",
                      padding: isUser ? "10px 15px" : "14px 16px",
                      borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background: isUser
                        ? "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)"
                        : "rgba(17, 24, 39, 0.8)",
                      border: isUser
                        ? "1px solid rgba(56, 189, 248, 0.4)"
                        : "1px solid rgba(255, 255, 255, 0.1)",
                      color: "#ffffff",
                      boxShadow: isUser
                        ? "0 4px 14px rgba(2, 132, 199, 0.25)"
                        : "0 6px 20px rgba(0, 0, 0, 0.35)",
                      wordBreak: "break-word"
                    }}
                  >
                    {isUser ? (
                      <div style={{ fontSize: "0.88rem", whiteSpace: "pre-wrap" }}>
                        {msg.text}
                      </div>
                    ) : (
                      <div>
                        <MarkdownRenderer content={msg.text} />

                        {/* Interactive Action Buttons */}
                        {msg.actions && msg.actions.length > 0 && (
                          <div style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "8px",
                            marginTop: "14px",
                            paddingTop: "12px",
                            borderTop: "1px solid rgba(255, 255, 255, 0.08)"
                          }}>
                            {msg.actions.map((act, aIdx) => (
                              <button
                                key={aIdx}
                                onClick={() => handleActionClick(act)}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  padding: "6px 12px",
                                  borderRadius: "8px",
                                  background: "rgba(0, 242, 254, 0.12)",
                                  border: "1px solid rgba(0, 242, 254, 0.35)",
                                  color: "var(--cyan-primary)",
                                  fontSize: "0.78rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  transition: "all 0.15s ease"
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = "rgba(0, 242, 254, 0.25)";
                                  e.currentTarget.style.boxShadow = "0 0 10px rgba(0, 242, 254, 0.3)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = "rgba(0, 242, 254, 0.12)";
                                  e.currentTarget.style.boxShadow = "none";
                                }}
                              >
                                <span>{act.label}</span>
                                <ArrowRight size={13} />
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Offline fallback indicator */}
                        {msg._offline && (
                          <div className="msg-offline-tag">
                            <WifiOff size={10} />
                            <span>Local Engine (backend offline)</span>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 14px",
                background: "rgba(17, 24, 39, 0.6)",
                border: "1px solid rgba(0, 242, 254, 0.2)",
                borderRadius: "14px",
                width: "fit-content",
                color: "var(--cyan-primary)",
                fontSize: "0.78rem"
              }}>
                <Sparkles size={14} className="copilot-launcher-pulse" />
                <span>Computing real-time analytics...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input & Form Area */}
          <div style={{
            padding: "12px 14px",
            background: "rgba(13, 19, 32, 0.95)",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)"
          }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(17, 24, 39, 0.8)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                borderRadius: "12px",
                padding: "4px 8px 4px 12px",
                transition: "border-color 0.2s"
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about GPA, TD sheets, next lab, or PWN roadmap..."
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#ffffff",
                  fontSize: "0.85rem",
                  fontFamily: "var(--font-sans)",
                  padding: "6px 0"
                }}
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: inputMessage.trim() && !isTyping
                    ? "linear-gradient(135deg, #00f2fe 0%, #3b82f6 100%)"
                    : "rgba(255, 255, 255, 0.08)",
                  border: "none",
                  color: inputMessage.trim() && !isTyping ? "#070a12" : "var(--text-dim)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: inputMessage.trim() && !isTyping ? "pointer" : "default",
                  transition: "all 0.15s ease",
                  boxShadow: inputMessage.trim() && !isTyping ? "0 0 12px rgba(0, 242, 254, 0.35)" : "none"
                }}
              >
                <Send size={16} />
              </button>
            </form>

            {/* Footer Micro Tag */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "8px",
              padding: "0 4px",
              fontSize: "0.68rem",
              color: "var(--text-dim)"
            }}>
              <span className="mono">Privileged Local Heuristics</span>
              <span>Press <kbd style={{ background: "rgba(255,255,255,0.08)", padding: "1px 4px", borderRadius: "3px" }}>Ctrl+J</kbd> to toggle</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

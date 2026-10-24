// AIChatBot.jsx - Clean Minimal AI Coach Chat Interface matching Aegis OS specifications

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useApp } from "../context/AppContext";
import { queryCopilot } from "../utils/copilotEngine";
import {
  checkBackendHealth,
  sendChatMessage,
  buildClientContext,
} from "../utils/apiService";
import MarkdownRenderer from "./MarkdownRenderer";
import { AegisDeltaLogo } from "./Navigation";
import { X, Send, Bot, Wifi, WifiOff } from "lucide-react";

const CHAT_STORAGE_KEY = "AEGIS_COPILOT_CHAT_HISTORY_V1";

const SUGGESTION_CHIPS = [
  "Plan my study week",
  "Explain buffer overflows",
  "Review my CTF progress",
  "Help with my CV",
];

export default function AIChatBot() {
  const appState = useApp();
  const { isCopilotOpen, setIsCopilotOpen } = appState;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not read chat history from localStorage", e);
    }
    return [];
  });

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

  // Save messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn("Could not persist chat history", e);
    }
  }, [messages]);

  // Auto-scroll to bottom
  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (isCopilotOpen) {
      scrollToBottom("auto");
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isCopilotOpen]);

  useEffect(() => {
    if (isCopilotOpen) {
      scrollToBottom("smooth");
    }
  }, [messages, isTyping]);

  // Global Escape key listener to close chat
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isCopilotOpen) {
        setIsCopilotOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCopilotOpen, setIsCopilotOpen]);

  // Auto-grow textarea
  const handleTextareaChange = (e) => {
    setInputMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const handleSendMessage = async (textToSend) => {
    const prompt = (textToSend || inputMessage).trim();
    if (!prompt || isTyping) return;

    const userTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt,
      timestamp: userTimestamp,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setIsTyping(true);

    try {
      const clientCtx = buildClientContext(appState);
      const conversationHistory = [...messages, userMsg].slice(-10);

      const response = await sendChatMessage(prompt, conversationHistory, clientCtx);

      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        timestamp: botTimestamp,
        offlineFallback: response.source === "mock" || response.source === "offline",
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.warn("Backend chat failed, falling back to local copilot engine", err);
      const localResult = queryCopilot(prompt, appState);
      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const fallbackMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: localResult.text,
        timestamp: botTimestamp,
        offlineFallback: true,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    // Enter to send (Shift+Enter for newline, Ctrl+Enter also sends)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isCopilotOpen) return null;

  return (
    <div className="chat-modal-backdrop" onClick={() => setIsCopilotOpen(false)}>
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
          <button
            className="chat-close-btn"
            onClick={() => setIsCopilotOpen(false)}
            aria-label="Close chat"
          >
            <X size={16} />
          </button>
        </div>

        {/* Message Area */}
        <div className="chat-messages-area">
          {messages.length === 0 ? (
            /* Empty State */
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
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              const isHovered = hoveredMsgId === msg.id;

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
                        <span>{msg.content}</span>
                      ) : (
                        <MarkdownRenderer content={msg.content} />
                      )}
                    </div>

                    {/* Timestamp visible only on hover */}
                    <span
                      className={`chat-timestamp ${isHovered ? "visible" : ""}`}
                    >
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
      </div>
    </div>
  );
}

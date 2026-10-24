// apiService.js - Aegis OS Backend API Client
// Connects the frontend chatbot to the FastAPI backend with graceful offline fallback

const BACKEND_URL = "http://127.0.0.1:8000";
const AUTH_TOKEN = "aegis-admin-token-2026-secure-auth";
const HEALTH_CACHE_TTL_MS = 15_000; // recheck backend every 15s

let _backendHealthy = null; // null = unknown, true/false
let _lastHealthCheck = 0;
let _conversationId = null; // persisted session ID

/**
 * Checks if the backend is reachable and updates cached status.
 * Returns { healthy: bool, provider: string, model: string }
 */
export async function checkBackendHealth() {
  const now = Date.now();
  if (now - _lastHealthCheck < HEALTH_CACHE_TTL_MS && _backendHealthy !== null) {
    return { healthy: _backendHealthy };
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/health`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      _backendHealthy = true;
      _lastHealthCheck = now;
      return {
        healthy: true,
        provider: data?.llm_provider || "ollama",
        model: data?.model || "qwen2.5:3b",
        status: data?.status || "ok",
      };
    }
  } catch {
    // backend unreachable
  }
  _backendHealthy = false;
  _lastHealthCheck = now;
  return { healthy: false };
}

/**
 * Force-invalidate the health cache (e.g. after a failed request).
 */
export function invalidateHealthCache() {
  _lastHealthCheck = 0;
  _backendHealthy = null;
}

/**
 * Sends a chat message to the backend.
 * Automatically manages conversation session.
 * Returns { text, actions, provider_info, conversation_id }
 * Throws on network / HTTP error.
 */
export async function sendChatMessage(userMessage, clientContext = {}) {
  const body = {
    message: userMessage,
    conversation_id: _conversationId || undefined,
    client_context: clientContext,
  };

  const res = await fetch(`${BACKEND_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AUTH_TOKEN}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90_000), // 90s for slow local LLM
  });

  if (!res.ok) {
    const errorBody = await res.text().catch(() => "");
    throw new Error(`Backend responded ${res.status}: ${errorBody.slice(0, 200)}`);
  }

  const data = await res.json();

  // Persist conversation ID for subsequent turns
  if (data.conversation_id) {
    _conversationId = data.conversation_id;
  }

  return {
    text: data.message?.text || "",
    actions: data.message?.actions || [],
    provider_info: data.provider_info || {},
    conversation_id: data.conversation_id,
  };
}

/**
 * Resets the conversation session (starts fresh on next message).
 */
export function resetConversation() {
  _conversationId = null;
}

/**
 * Returns the current active conversation ID.
 */
export function getConversationId() {
  return _conversationId;
}

/**
 * Builds a minimal client context snapshot from Aegis OS appState
 * to send to the backend for server-side context construction.
 */
export function buildClientContext(appState) {
  const {
    subjects = [],
    timetableSlots = [],
    cyberSkills = [],
    ctfs = [],
    goals = { daily: [], weekly: [], semester: [], longTerm: [] },
    streak = { currentDays: 0 },
    xp = { totalXP: 0, academicXP: 0, cyberXP: 0 },
    studySessions = [],
  } = appState;

  return {
    subjects,
    timetable_slots: timetableSlots,
    cyber_skills: cyberSkills,
    ctfs,
    goals,
    streak,
    xp,
    study_sessions: studySessions,
  };
}

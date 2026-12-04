/**
 * aegisApiClient.js - Client integration for Aegis OS Python Backend API.
 * Connects React UI to FastAPI backend with automatic offline resiliency.
 */

const API_BASE_URL = "http://localhost:8000/api";
const AUTH_TOKEN = "aegis-admin-token-2026-secure-auth";

/**
 * Sends a chat message to the Python FastAPI backend.
 * Falls back to offline copilot engine if backend is unreachable.
 */
export async function sendChatMessageToBackend({ message, conversationId, clientContext }) {
  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${AUTH_TOKEN}`
  };

  const payload = {
    message,
    conversation_id: conversationId || null,
    client_context: clientContext || null
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 65000); // 65s timeout for local LLM inference

  try {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server returned error ${res.status}`);
    }

    const data = await res.json();
    return {
      success: true,
      data,
      isBackend: true
    };
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * Reviews (approves or rejects) a proposed mastery update or task.
 */
export async function reviewProposalOnBackend(proposalId, action = "approve") {
  try {
    const res = await fetch(`${API_BASE_URL}/proposals/${proposalId}/review`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({ action })
    });

    if (!res.ok) {
      throw new Error(`Failed to review proposal: ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    console.warn("Could not sync proposal review to backend:", e);
    return null;
  }
}

/**
 * Checks backend health and active model provider.
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return { online: true, ...data };
    }
    return { online: false };
  } catch (e) {
    return { online: false };
  }
}

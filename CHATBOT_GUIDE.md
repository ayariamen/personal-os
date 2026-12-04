# Aegis Coach: chatbot guide

Open this file from the Personal OS project root. Use the links to jump to the real source. This is a map, not a second copy of the chatbot: change the linked source files to change the app.

## What do I edit?

| If you want to… | Open… | Change… |
| --- | --- | --- |
| Hide the Send button | [AIChatBot.jsx](chatbot/frontend/AIChatBot.jsx#L735) | Remove the Send button’s JSX only. Keep the textarea’s `onKeyDown` and `handleSendMessage`; Enter still sends. The dashboard has a separate Send query button in [DashboardView.jsx](src/modules/Dashboard/DashboardView.jsx). |
| Make Enter insert a newline and Ctrl+Enter send | [AIChatBot.jsx](chatbot/frontend/AIChatBot.jsx#L394) | Change `handleKeyDown`; update the textarea placeholder too. The global shortcut lives in [App.jsx](src/App.jsx#L23). |
| Change “Plan my study week” | [AIChatBot.jsx](chatbot/frontend/AIChatBot.jsx#L33) | Edit `SUGGESTION_CHIPS`. These are the initial suggestions. Suggestions returned after a reply come from the selected provider. |
| Return exactly “bonjour” for a greeting | [chat.py](chatbot/backend/app/routers/chat.py#L73) | Before the provider call, set a rule result for the exact greeting. Keep the shared code that saves and returns the result. See below. |
| Change the coach’s tone or language for model replies | [providers/base.py](chatbot/backend/app/providers/base.py#L6) | Edit `SYSTEM_COACH_PROMPT`. Start a fresh chat and repeat a test question while Ollama is running; the system prompt does not control the mock provider. |
| Limit messages to 200 characters | [schemas.py](chatbot/backend/app/models/schemas.py#L53) and [AIChatBot.jsx](chatbot/frontend/AIChatBot.jsx#L735) | Change `ChatRequest.message` to `max_length=200`; add `maxLength={200}` on the textarea for immediate feedback. Test typing and sending 200 characters; the API should reject 201. |
| Select another installed Ollama model | [config.py](chatbot/backend/app/config.py#L38) | Set `OLLAMA_MODEL` in your local backend environment, then restart FastAPI. Don’t commit your local environment file. |
| Change how far back the model remembers | [chat.py](chatbot/backend/app/routers/chat.py#L62) | Change the slice `history[-6:]`. It counts six individual messages, not six user-and-assistant pairs. SQLite keeps more than what is sent to the model. |

### Exact greeting rule

Inside `chat_endpoint`, replace the section labeled “Invoke LLM provider” with the structure below. Put the **existing provider selection, try block, and fallback** under the else. Leave the extraction of `response_text`, persistence, and `ChatResponse` below it.

```python
if req.message.strip().casefold() == "bonjour":
    raw_res = {"text": "bonjour", "provider": "rule"}
else:
    # Move the existing provider selection and try/except here.
```

Test: `Bonjour` and ` bonjour ` should reply `bonjour` without calling Ollama. `Bonjour, ça va ?` should still use the usual model path. Don't use an early return here: it would skip the existing code that saves the reply.

### Ctrl+Enter to send

Replace `handleKeyDown` in the chatbot modal. Plain Enter keeps the textarea's default newline. Stopping propagation prevents the app-wide shortcut from toggling the chat when the textarea has focus.

```jsx
const handleKeyDown = (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    e.stopPropagation();
    handleSendMessage();
  }
};
```

## One message, end to end

1. `handleSendMessage` trims input, rejects empty or concurrent sends, appends the user message, and shows a typing state.
2. `buildClientContext` gathers app data. `sendChatMessage` makes `POST /api/chat` with the message, a conversation ID if known, and the context.
3. `chat_endpoint` validates the input, authenticates the caller, creates or loads the conversation, saves the message, and gives recent history and selected context to the provider.
4. `OllamaProvider.generate_response` combines the system prompt and context with the message sequence and calls local Ollama. FastAPI falls back to `MockProvider` if the model call fails.
5. FastAPI saves the reply and returns it with `conversation_id` and `provider_info`. React displays the reply and stores a separate archive in the browser. The API client remembers the conversation ID in memory for the next request.

## Function index

### React: input, UI, and browser archives

[AIChatBot.jsx](chatbot/frontend/AIChatBot.jsx)
- `getStoredArchives`, `persistArchives`, `formatSession`, `saveSessionToArchive`: read, write, format, and update the browser archive.
- `pollBackendHealth`: refresh the backend status indicator. It does not prove Ollama can generate a reply.
- `scrollToBottom`, `handleTextareaChange`: scroll the transcript and resize the textarea.
- `handleNewChat`, `handleCloseModal`: save the visible session, clear the modal state, and reset the API conversation ID.
- `handleOpenArchivedSession`: reload a saved transcript into the UI. In the current code it does not reconnect that archive to the backend conversation ID.
- `handleDeleteSession`, `handleClearAllArchives`, `handleExportArchives`: manage local browser archives. These do not delete SQLite history.
- `handleSendMessage`, `handleKeyDown`: submit a message and decide which key sends it.
- [MarkdownRenderer.jsx](chatbot/frontend/MarkdownRenderer.jsx): formats the reply for display.
- [App.jsx](src/App.jsx#L23): `GlobalKeyListeners` handles the app-wide shortcut.

### React: API and offline fallback

[apiService.js](chatbot/frontend/apiService.js)
- `sendChatMessage`: send the request, read the reply, and save the active conversation ID. This is the client imported by the chatbot modal.
- `buildClientContext`: turn selected fields from AppContext into the API payload.
- `checkBackendHealth`, `invalidateHealthCache`: probe FastAPI and manage the cached status.
- `resetConversation`, `getConversationId`: clear or read the current API conversation ID.

[copilotEngine.js](chatbot/frontend/copilotEngine.js#L557)
- `queryCopilot`: browser-side offline dispatcher. `normalizeQuery`, `hasWord`, and `buildCopilotContext` prepare input and app data.
- `handleAcademicIntelligence`, `handleScheduleAndPriorities`, `handleCyberProgression`, `handleGoalsAndProductivity`, `handleGPASimulation`, and `handleGeneralHelp` provide topic-specific rule-based replies.
- `dispatchToExternalLLM` is a separate path in this utility, not the modal’s normal FastAPI route.
- **Known live-edit exercise:** the modal's catch block uses the wrong call shape on this revision. Restore the intended browser fallback with `const localResult = await queryCopilot({ query: prompt, appState });`.

### FastAPI: chat, model, and storage

- [chat.py](chatbot/backend/app/routers/chat.py): `chat_endpoint` coordinates the main flow. `get_conversations`, `get_messages`, and `delete_conversation` serve backend history.
- [schemas.py](chatbot/backend/app/models/schemas.py): `ChatRequest`, `ChatResponse`, `ChatMessage`, and `ActionChip` define the request and reply shapes.
- [context_builder.py](chatbot/backend/app/context/context_builder.py): `build_context` selects app context; `sanitize_untrusted_text` cleans bounded note text where used.
- [providers/__init__.py](chatbot/backend/app/providers/__init__.py): `get_llm_provider` selects the provider. [ollama_provider.py](chatbot/backend/app/providers/ollama_provider.py) contains `generate_response`, `_detect_tool_calls`, and `_generate_follow_up_actions`. [mock_provider.py](chatbot/backend/app/providers/mock_provider.py) contains the server-side rule-based alternative.
- [database.py](chatbot/backend/app/database.py): `init_db` prepares SQLite; `get_or_create_conversation`, `save_message`, `list_conversations`, and `get_conversation_messages` manage conversation persistence.
- [tools/registry.py](chatbot/backend/app/tools/registry.py) and [proposals.py](chatbot/backend/app/routers/proposals.py): `AegisToolEngine.execute_tool` processes recognized app actions; `list_proposals` and `review_proposal` handle proposal state. Generating a proposal is not the same as applying it.
- [health.py](chatbot/backend/app/routers/health.py): `health_check` reports API status and configured provider. For actual inference, inspect the chat response’s `provider_info.provider` instead.

## Quick demo checks

- Send a short study question, then ask what you just asked. Click New Chat and ask again. Explain the difference between backend conversation context and the browser archive.
- With FastAPI running, stop only Ollama and send a study question. The backend mock should still answer. If FastAPI itself is off, the browser fallback is the intended route, with the call fix above.
- Before a live demo, start Ollama, make sure the configured model is installed, then launch [start-os.bat](start-os.bat) on Windows. Verify an actual reply. Keep the current build local rather than treating its development credentials as production authentication.

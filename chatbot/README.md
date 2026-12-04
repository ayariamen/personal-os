# Aegis Coach

Start with the [live-edit guide](../CHATBOT_GUIDE.md).

- [frontend/AIChatBot.jsx](frontend/AIChatBot.jsx): buttons, input, keyboard shortcuts, chat and archives.
- [frontend/apiService.js](frontend/apiService.js): communication with FastAPI.
- [backend/app/routers/chat.py](backend/app/routers/chat.py): request handling, model calls, and conversation storage.
- [backend/app/providers/base.py](backend/app/providers/base.py): system prompt.
- [backend/tests](backend/tests): run from project root with `python -m pytest chatbot/backend/tests`.

The main dashboard and shared styles stay in `src/`. The Windows launcher still works through `backend/run.py`; keep your existing `backend/.venv`, `backend/.env`, and `backend/data` where they are. The frontend and backend still run as separate services.

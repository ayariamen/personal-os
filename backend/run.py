"""Launcher script for Aegis backend."""

import uvicorn
from app.config import settings

if __name__ == "__main__":
    print(f"[*] Starting Aegis OS Backend on http://{settings.HOST}:{settings.PORT}")
    print(f"[*] Configured Model Provider: {settings.MODEL_PROVIDER}")
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)

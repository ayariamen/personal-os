"""Launcher script for Aegis backend."""

import sys
from pathlib import Path

import uvicorn

SOURCE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SOURCE_DIR))
from app.config import settings

if __name__ == "__main__":
    print(f"[*] Starting Aegis OS Backend on http://{settings.HOST}:{settings.PORT}")
    print(f"[*] Configured Model Provider: {settings.MODEL_PROVIDER}")
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True, reload_dirs=[str(SOURCE_DIR)], app_dir=str(SOURCE_DIR))

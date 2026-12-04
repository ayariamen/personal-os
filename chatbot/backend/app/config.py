"""Application configuration and environment settings for Aegis Backend."""

import os
import json
from pathlib import Path
from typing import List
from pydantic import BaseModel, Field

# Retain the original local environment and database paths after moving the source.
BACKEND_DIR = Path(__file__).resolve().parents[3] / "backend"

def _load_env_file(filepath: Path) -> None:
    """Simple parser to load .env into os.environ if not already present."""
    if not filepath.exists():
        return
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                v = v.strip().strip('"').strip("'")
                if k not in os.environ:
                    os.environ[k] = v
    except Exception:
        pass

# Attempt to load backend/.env
_load_env_file(BACKEND_DIR / ".env")

class Settings(BaseModel):
    HOST: str = Field(default_factory=lambda: os.getenv("HOST", "127.0.0.1"))
    PORT: int = Field(default_factory=lambda: int(os.getenv("PORT", "8000")))
    CORS_ORIGINS: List[str] = Field(default_factory=lambda: json.loads(os.getenv("CORS_ORIGINS", '["http://localhost:5173", "http://127.0.0.1:5173"]')))
    
    # Model Provider: "ollama", "openai", "mock"
    MODEL_PROVIDER: str = Field(default_factory=lambda: os.getenv("MODEL_PROVIDER", "ollama").lower())
    
    # Ollama settings
    OLLAMA_BASE_URL: str = Field(default_factory=lambda: os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434"))
    OLLAMA_MODEL: str = Field(default_factory=lambda: os.getenv("OLLAMA_MODEL", "qwen2.5:3b"))
    OLLAMA_TIMEOUT_SECONDS: float = Field(default_factory=lambda: float(os.getenv("OLLAMA_TIMEOUT_SECONDS", "60.0")))
    
    # OpenAI settings
    OPENAI_API_KEY: str = Field(default_factory=lambda: os.getenv("OPENAI_API_KEY", ""))
    OPENAI_BASE_URL: str = Field(default_factory=lambda: os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"))
    OPENAI_MODEL: str = Field(default_factory=lambda: os.getenv("OPENAI_MODEL", "gpt-4o-mini"))
    
    # Security & Persistence
    DATABASE_PATH: str = Field(default_factory=lambda: str(BACKEND_DIR / "data" / "aegis.db"))
    AUTH_SECRET_KEY: str = Field(default_factory=lambda: os.getenv("AUTH_SECRET_KEY", "aegis-admin-token-2026-secure-auth"))
    RATE_LIMIT_PER_MINUTE: int = Field(default_factory=lambda: int(os.getenv("RATE_LIMIT_PER_MINUTE", "60")))

settings = Settings()

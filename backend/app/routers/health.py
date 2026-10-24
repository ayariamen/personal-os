"""Health and system diagnostics router."""

from fastapi import APIRouter
from app.config import settings
from app.database import get_db_path

router = APIRouter(prefix="/api", tags=["Health"])

@router.get("/health")
def health_check():
    db_file = get_db_path()
    return {
        "status": "healthy",
        "service": "Aegis OS Chatbot & Coaching Engine",
        "model_provider": settings.MODEL_PROVIDER,
        "ollama_model": settings.OLLAMA_MODEL if settings.MODEL_PROVIDER == "ollama" else None,
        "database_exists": db_file.exists(),
        "database_path": str(db_file)
    }

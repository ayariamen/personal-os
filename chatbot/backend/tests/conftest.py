"""Pytest configuration and fixtures for Aegis Backend."""

import os
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

# Configure environment for tests before importing app
os.environ["MODEL_PROVIDER"] = "mock"
os.environ["DATABASE_PATH"] = str(Path(__file__).parent / "test_aegis.db")
os.environ["AUTH_SECRET_KEY"] = "test-admin-secret-key-123"

from app.main import app
from app.database import init_db, get_db_path

@pytest.fixture(autouse=True)
def setup_test_db():
    """Sets up a clean test database for every test session."""
    db_p = get_db_path()
    if db_p.exists():
        try:
            db_p.unlink()
        except Exception:
            pass
    init_db()
    yield
    if db_p.exists():
        try:
            db_p.unlink()
        except Exception:
            pass

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c

@pytest.fixture
def admin_headers():
    return {"Authorization": "Bearer test-admin-secret-key-123"}

@pytest.fixture
def student_headers():
    return {"Authorization": "Bearer student-guest-token-2026"}

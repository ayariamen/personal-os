"""FastAPI main entrypoint for Aegis OS Chatbot & AI Coaching Service."""

import time
from typing import Dict, List
from collections import defaultdict
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import health, chat, proposals

# Simple in-memory rate limiter per client IP
RATE_LIMIT_STORE: Dict[str, List[float]] = defaultdict(list)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database
    init_db()
    yield
    # Shutdown logic if needed

app = FastAPI(
    title="Aegis OS AI Coaching Service",
    description="Offline-first, privacy-preserving AI cybersecurity and academic coach for Aegis OS.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting middleware
@app.middleware("http")
async def rate_limiting_middleware(request: Request, call_next):
    # Skip rate limiting for health check and options
    if request.url.path == "/api/health" or request.method == "OPTIONS":
        return await call_next(request)

    client_ip = request.client.host if request.client else "127.0.0.1"
    now = time.time()
    window_start = now - 60.0

    # Purge old requests
    RATE_LIMIT_STORE[client_ip] = [t for t in RATE_LIMIT_STORE[client_ip] if t > window_start]

    if len(RATE_LIMIT_STORE[client_ip]) >= settings.RATE_LIMIT_PER_MINUTE:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": "Too many requests. Please slow down."}
        )

    RATE_LIMIT_STORE[client_ip].append(now)
    return await call_next(request)

# Include routers
app.include_router(health.router)
app.include_router(chat.router)
app.include_router(proposals.router)

@app.get("/")
def root():
    return {
        "message": "Aegis OS Chatbot & Intelligence API is operational.",
        "docs": "/docs",
        "health": "/api/health"
    }

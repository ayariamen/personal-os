"""SQLite database persistence layer with user isolation and WAL mode."""

import sqlite3
import json
import os
from pathlib import Path
from typing import List, Optional, Dict, Any
from datetime import datetime

from app.config import settings

def get_db_path() -> Path:
    p = Path(settings.DATABASE_PATH)
    p.parent.mkdir(parents=True, exist_ok=True)
    return p

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(get_db_path(), timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn

def init_db() -> None:
    """Initialize database tables with foreign keys and indexes."""
    with get_connection() as conn:
        conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            username TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'student',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);

        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            sender TEXT NOT NULL,
            text TEXT NOT NULL,
            actions_json TEXT,
            proposal_json TEXT,
            timestamp TEXT NOT NULL,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);
        CREATE INDEX IF NOT EXISTS idx_messages_user ON messages(user_id);

        CREATE TABLE IF NOT EXISTS proposals (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            evidence TEXT,
            data_json TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_proposals_user ON proposals(user_id);
        CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
        """)

        # Ensure default administrator user exists
        now = datetime.now().isoformat()
        conn.execute("""
            INSERT OR IGNORE INTO users (user_id, username, role, created_at)
            VALUES ('usr_admin', 'Admin (Aegis Operator)', 'admin', ?)
        """, (now,))

        conn.execute("""
            INSERT OR IGNORE INTO users (user_id, username, role, created_at)
            VALUES ('usr_student_demo', 'Student Guest', 'student', ?)
        """, (now,))

# Repository functions with strict user isolation

def get_or_create_conversation(conv_id: Optional[str], user_id: str, title: Optional[str] = None) -> Dict[str, Any]:
    with get_connection() as conn:
        now = datetime.now().isoformat()
        if conv_id:
            row = conn.execute(
                "SELECT * FROM conversations WHERE id = ? AND user_id = ?",
                (conv_id, user_id)
            ).fetchone()
            if row:
                return dict(row)

        new_id = conv_id or f"conv_{int(datetime.now().timestamp()*1000)}"
        new_title = title or "Aegis Coaching Session"
        conn.execute("""
            INSERT INTO conversations (id, user_id, title, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
        """, (new_id, user_id, new_title, now, now))
        return {
            "id": new_id,
            "user_id": user_id,
            "title": new_title,
            "created_at": now,
            "updated_at": now
        }

def list_conversations(user_id: str) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute("""
            SELECT c.*, COUNT(m.id) as message_count
            FROM conversations c
            LEFT JOIN messages m ON c.id = m.conversation_id
            WHERE c.user_id = ?
            GROUP BY c.id
            ORDER BY c.updated_at DESC
        """, (user_id,)).fetchall()
        return [dict(r) for r in rows]

def save_message(
    conversation_id: str,
    user_id: str,
    sender: str,
    text: str,
    actions: Optional[List[Dict[str, Any]]] = None,
    proposal: Optional[Dict[str, Any]] = None,
    msg_id: Optional[str] = None
) -> Dict[str, Any]:
    with get_connection() as conn:
        now = datetime.now().isoformat()
        new_id = msg_id or f"msg_{int(datetime.now().timestamp()*1000)}"
        actions_str = json.dumps(actions) if actions else None
        proposal_str = json.dumps(proposal) if proposal else None

        conn.execute("""
            INSERT INTO messages (id, conversation_id, user_id, sender, text, actions_json, proposal_json, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (new_id, conversation_id, user_id, sender, text, actions_str, proposal_str, now))

        conn.execute("""
            UPDATE conversations SET updated_at = ? WHERE id = ? AND user_id = ?
        """, (now, conversation_id, user_id))

        return {
            "id": new_id,
            "conversation_id": conversation_id,
            "user_id": user_id,
            "sender": sender,
            "text": text,
            "actions": actions or [],
            "proposal": proposal,
            "timestamp": now
        }

def get_conversation_messages(conversation_id: str, user_id: str) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        # Verify conversation ownership first
        owner = conn.execute(
            "SELECT user_id FROM conversations WHERE id = ?",
            (conversation_id,)
        ).fetchone()
        if not owner or owner["user_id"] != user_id:
            return []

        rows = conn.execute("""
            SELECT * FROM messages
            WHERE conversation_id = ? AND user_id = ?
            ORDER BY timestamp ASC
        """, (conversation_id, user_id)).fetchall()

        messages = []
        for r in rows:
            m = dict(r)
            m["actions"] = json.loads(m["actions_json"]) if m.get("actions_json") else []
            m["proposal"] = json.loads(m["proposal_json"]) if m.get("proposal_json") else None
            messages.append(m)
        return messages

def save_proposal(
    user_id: str,
    prop_type: str,
    title: str,
    description: str,
    evidence: Optional[str],
    data: Dict[str, Any],
    prop_id: Optional[str] = None
) -> Dict[str, Any]:
    with get_connection() as conn:
        now = datetime.now().isoformat()
        conn.execute("""
            INSERT OR IGNORE INTO users (user_id, username, role, created_at)
            VALUES (?, ?, 'student', ?)
        """, (user_id, user_id, now))
        new_id = prop_id or f"prop_{int(datetime.now().timestamp()*1000)}"
        data_str = json.dumps(data)

        conn.execute("""
            INSERT INTO proposals (id, user_id, type, title, description, evidence, data_json, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
        """, (new_id, user_id, prop_type, title, description, evidence, data_str, now))

        return {
            "id": new_id,
            "user_id": user_id,
            "type": prop_type,
            "title": title,
            "description": description,
            "evidence": evidence,
            "data": data,
            "status": "pending",
            "created_at": now
        }

def get_user_proposals(user_id: str, status: Optional[str] = None) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        if status:
            rows = conn.execute(
                "SELECT * FROM proposals WHERE user_id = ? AND status = ? ORDER BY created_at DESC",
                (user_id, status)
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM proposals WHERE user_id = ? ORDER BY created_at DESC",
                (user_id,)
            ).fetchall()

        res = []
        for r in rows:
            p = dict(r)
            p["data"] = json.loads(p["data_json"]) if p.get("data_json") else {}
            res.append(p)
        return res

def update_proposal_status(prop_id: str, user_id: str, new_status: str) -> Optional[Dict[str, Any]]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM proposals WHERE id = ? AND user_id = ?",
            (prop_id, user_id)
        ).fetchone()
        if not row:
            return None

        conn.execute(
            "UPDATE proposals SET status = ? WHERE id = ? AND user_id = ?",
            (new_status, prop_id, user_id)
        )
        updated = conn.execute("SELECT * FROM proposals WHERE id = ?", (prop_id,)).fetchone()
        p = dict(updated)
        p["data"] = json.loads(p["data_json"]) if p.get("data_json") else {}
        return p

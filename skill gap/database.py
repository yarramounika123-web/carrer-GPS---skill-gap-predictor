import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "skill_gap_ai.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS assessments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_name TEXT NOT NULL,
                career_role TEXT NOT NULL,
                scores_json TEXT NOT NULL,
                gaps_json TEXT NOT NULL,
                readiness TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

def save_assessment(name, role, scores_json, gaps_json, readiness):
    with get_connection() as conn:
        cursor = conn.execute(
            "INSERT INTO assessments (student_name, career_role, scores_json, gaps_json, readiness) VALUES (?, ?, ?, ?, ?)",
            (name, role, scores_json, gaps_json, readiness)
        )
        return cursor.lastrowid

def recent_assessments(limit=10):
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM assessments ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(row) for row in rows]

# config/database.py
# Sets up the SQLite database connection.
# SQLite is file-based — no separate server needed.
# Tables are created automatically on first run.

import sqlite3
import os

DATABASE_PATH = os.getenv("DATABASE_PATH", "expense_tracker.db")


def get_db_connection():
    """
    Opens a connection to the SQLite database.
    row_factory = sqlite3.Row makes rows accessible like dicts:
      row["amount"] instead of row[0]
    """
    conn = sqlite3.connect(
        DATABASE_PATH,
        detect_types=sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
    )
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """
    Creates the users and transactions tables if they don't exist.
    Called once when the Flask app starts.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    # USERS TABLE — stores account credentials
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            username      TEXT    NOT NULL UNIQUE,
            email         TEXT    NOT NULL UNIQUE,
            password_hash TEXT    NOT NULL,
            created_at    TEXT    DEFAULT (datetime('now'))
        )
    """)

    # TRANSACTIONS TABLE — every income / expense entry
    # CHECK constraint ensures type is only 'income' or 'expense'
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id     INTEGER NOT NULL,
            type        TEXT    NOT NULL CHECK(type IN ('income','expense')),
            amount      REAL    NOT NULL CHECK(amount > 0),
            category    TEXT    NOT NULL,
            description TEXT,
            date        TEXT    NOT NULL,
            created_at  TEXT    DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)

    # Try to add archiving columns if they don't exist (for existing databases)
    try:
        cursor.execute("ALTER TABLE transactions ADD COLUMN is_archived INTEGER DEFAULT 0")
    except sqlite3.OperationalError:
        pass # Column likely already exists

    try:
        cursor.execute("ALTER TABLE transactions ADD COLUMN archive_group TEXT")
    except sqlite3.OperationalError:
        pass # Column likely already exists

    conn.commit()
    conn.close()
    print("Database initialized successfully.")
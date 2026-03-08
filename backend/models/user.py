# models/user.py
# The User model handles all database operations for the users table.
# It uses bcrypt for password hashing — passwords are NEVER stored in plain text.

import bcrypt
from config.database import get_db_connection


class UserModel:

    @staticmethod
    def create_user(username, email, password):
        """
        Inserts a new user into the database.
        bcrypt.hashpw hashes the password with a random salt.
        The salt is embedded in the hash, so we don't need to store it separately.
        Returns the new user's ID, or None if the email/username already exists.
        """
        # Encode password to bytes (bcrypt requires bytes, not str)
        password_bytes = password.encode("utf-8")
        # Generate salt and hash the password together
        password_hash = bcrypt.hashpw(password_bytes, bcrypt.gensalt()).decode("utf-8")

        conn = get_db_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
                (username, email, password_hash)
            )
            conn.commit()
            return cursor.lastrowid  # the auto-generated ID of the new row
        except Exception:
            return None  # duplicate username or email
        finally:
            conn.close()

    @staticmethod
    def find_by_email(email):
        """
        Fetches a user row by email address.
        Returns a sqlite3.Row (dict-like) or None.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()
        conn.close()
        return user

    @staticmethod
    def find_by_id(user_id):
        """
        Fetches a user row by primary key.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        user = cursor.fetchone()
        conn.close()
        return user

    @staticmethod
    def verify_password(plain_password, hashed_password):
        """
        Compares a plain-text password against the stored bcrypt hash.
        bcrypt.checkpw re-hashes the plain text and compares — returns True/False.
        """
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
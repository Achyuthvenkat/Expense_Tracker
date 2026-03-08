# controllers/auth_controller.py
# Handles user registration and login logic.
# Controllers contain the business logic; routes just call these functions.

import jwt
import os
import datetime
from flask import request, jsonify
from models.user import UserModel

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "fallback-secret")


def generate_token(user_id):
    """
    Creates a signed JWT token.
    The payload contains the user_id and an expiration time (7 days from now).
    jwt.encode signs the payload with the secret — only our server can verify it.
    """
    payload = {
        "user_id": user_id,
        # datetime.utcnow() + timedelta sets the expiration 7 days in the future
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def register():
    """
    POST /api/auth/register
    Expects JSON body: { username, email, password }
    Validates input, creates the user, returns a JWT token.
    """
    data = request.get_json()

    # --- Input Validation ---
    if not data:
        return jsonify({"error": "No data provided"}), 400

    username = data.get("username", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not username or not email or not password:
        return jsonify({"error": "Username, email, and password are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if "@" not in email:
        return jsonify({"error": "Invalid email address"}), 400

    # --- Create User ---
    user_id = UserModel.create_user(username, email, password)
    if not user_id:
        return jsonify({"error": "Username or email already exists"}), 409  # 409 Conflict

    token = generate_token(user_id)
    return jsonify({
        "message": "Registration successful",
        "token": token,
        "user": {"id": user_id, "username": username, "email": email}
    }), 201  # 201 Created


def login():
    """
    POST /api/auth/login
    Expects JSON body: { email, password }
    Verifies credentials and returns a JWT token.
    """
    data = request.get_json()

    if not data:
        return jsonify({"error": "No data provided"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    # Find user by email
    user = UserModel.find_by_email(email)

    # We give the same error whether the email is wrong or the password is wrong
    # to avoid revealing which one is incorrect (security best practice)
    if not user or not UserModel.verify_password(password, user["password_hash"]):
        return jsonify({"error": "Invalid email or password"}), 401

    token = generate_token(user["id"])
    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"]
        }
    }), 200
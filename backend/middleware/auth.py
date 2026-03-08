# middleware/auth.py
# JWT authentication middleware.
# Any route that needs a logged-in user should use the @token_required decorator.
#
# How JWT works:
#   1. User logs in -> server creates a JWT token containing the user_id
#   2. Client stores the token and sends it on every request:
#        Authorization: Bearer <token>
#   3. @token_required decodes the token, looks up the user, and passes
#      the user object to the route function.

import jwt
import os
from functools import wraps
from flask import request, jsonify
from models.user import UserModel

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "fallback-secret")


def token_required(f):
    """
    Decorator that protects a route by requiring a valid JWT.

    Usage:
        @app.route("/protected")
        @token_required
        def my_route(current_user):
            return jsonify({"user": current_user["username"]})

    The decorated function receives 'current_user' as its first argument.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Token is missing"}), 401

        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            user_id = payload["user_id"]
            current_user = UserModel.find_by_id(user_id)
            if not current_user:
                return jsonify({"error": "User not found"}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired. Please log in again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        return f(dict(current_user), *args, **kwargs)

    return decorated
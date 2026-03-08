# routes/auth_routes.py
# Defines URL paths for authentication endpoints.
# Routes are thin — they just call the appropriate controller function.
# Blueprint groups related routes together so they can be registered on the app.

from flask import Blueprint
from controllers.auth_controller import register, login

# 'auth_bp' is a Blueprint named 'auth'
# It will be registered under the prefix /api/auth in app.py
auth_bp = Blueprint("auth", __name__)

# POST /api/auth/register  →  register()
auth_bp.route("/register", methods=["POST"])(register)

# POST /api/auth/login  →  login()
auth_bp.route("/login", methods=["POST"])(login)
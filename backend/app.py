# app.py
# The main Flask application entry point.
# This file creates the Flask app, registers all blueprints (route groups),
# enables CORS (so the React frontend can call the API), and starts the server.

import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables from .env file into os.environ
load_dotenv()

from config.database import init_db
from routes.auth_routes import auth_bp
from routes.transaction_routes import transaction_bp

# --- App Creation ---
app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret")

# CORS allows the React frontend (running on localhost:3000) to call this API
# (browsers block cross-origin requests by default).
CORS(app, resources={r"/api/*": {"origins": "*"}})

# --- Register Blueprints ---
# Each blueprint gets a URL prefix — all auth routes start with /api/auth,
# all transaction routes start with /api/transactions.
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(transaction_bp, url_prefix="/api/transactions")

# --- Health Check ---
@app.route("/api/health")
def health():
    """Simple endpoint to verify the server is running."""
    return jsonify({"status": "ok", "message": "Expense Tracker API is running"}), 200

# --- Error Handlers ---
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({"error": "Method not allowed"}), 405

@app.errorhandler(500)
def internal_error(e):
    return jsonify({"error": "Internal server error"}), 500

# --- Startup ---
if __name__ == "__main__":
    # Initialize the database tables before the first request
    init_db()
    # debug=True auto-reloads on file changes (development only)
    app.run(debug=True, host="0.0.0.0", port=5000)
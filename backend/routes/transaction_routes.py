# routes/transaction_routes.py
# Defines URL paths for all transaction-related endpoints.
# Each route applies @token_required so only authenticated users can access them.

from flask import Blueprint
from middleware.auth import token_required
from controllers.transaction_controller import (
    add_transaction,
    get_transactions,
    update_transaction,
    delete_transaction,
    get_dashboard
)

transaction_bp = Blueprint("transactions", __name__)

# GET  /api/transactions/dashboard  →  get_dashboard()
# Must be defined BEFORE /api/transactions/<id> so Flask matches it first
@transaction_bp.route("/dashboard", methods=["GET"])
@token_required
def dashboard(current_user):
    return get_dashboard(current_user)

# GET  /api/transactions  →  get_transactions()
# POST /api/transactions  →  add_transaction()
@transaction_bp.route("/", methods=["GET"])
@token_required
def list_create(current_user):
    from flask import request
    if request.method == "GET":
        return get_transactions(current_user)

@transaction_bp.route("/", methods=["POST"])
@token_required
def create(current_user):
    return add_transaction(current_user)

# Combining GET and POST on the same path:
@transaction_bp.route("", methods=["GET", "POST"])
@token_required
def transactions(current_user):
    from flask import request
    if request.method == "GET":
        return get_transactions(current_user)
    return add_transaction(current_user)

# PUT    /api/transactions/<id>  →  update_transaction()
# DELETE /api/transactions/<id>  →  delete_transaction()
@transaction_bp.route("/<int:transaction_id>", methods=["PUT"])
@token_required
def update(current_user, transaction_id):
    return update_transaction(current_user, transaction_id)

@transaction_bp.route("/<int:transaction_id>", methods=["DELETE"])
@token_required
def delete(current_user, transaction_id):
    return delete_transaction(current_user, transaction_id)
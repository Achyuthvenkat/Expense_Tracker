# controllers/transaction_controller.py
# All transaction CRUD logic lives here.
# Each function is called from the routes file.
# 'current_user' is injected by the @token_required middleware.

from flask import request, jsonify
from models.transaction import TransactionModel

# Valid categories that users can select — kept as a set for fast lookup
VALID_CATEGORIES = {
    "Food", "Transport", "Shopping", "Bills", "Entertainment",
    "Health", "Education", "Travel", "Salary", "Freelance",
    "Investment", "Other"
}


def add_transaction(current_user):
    """
    POST /api/transactions
    Creates a new transaction for the logged-in user.
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    # Extract and validate each field
    type_ = data.get("type")
    amount = data.get("amount")
    category = data.get("category")
    description = data.get("description", "")
    date = data.get("date")

    if type_ not in ("income", "expense"):
        return jsonify({"error": "Type must be 'income' or 'expense'"}), 400

    if not amount or not isinstance(amount, (int, float)) or amount <= 0:
        return jsonify({"error": "Amount must be a positive number"}), 400

    if category not in VALID_CATEGORIES:
        return jsonify({"error": f"Invalid category. Choose from: {', '.join(VALID_CATEGORIES)}"}), 400

    if not date:
        return jsonify({"error": "Date is required (YYYY-MM-DD)"}), 400

    new_id = TransactionModel.create(
        user_id=current_user["id"],
        type_=type_,
        amount=float(amount),
        category=category,
        description=description,
        date=date
    )

    return jsonify({"message": "Transaction added", "id": new_id}), 201


def get_transactions(current_user):
    """
    GET /api/transactions
    Returns all transactions for the user with optional query filters:
      ?category=Food
      ?type=expense
      ?search=grocery
      ?start_date=2024-01-01
      ?end_date=2024-12-31
    request.args reads the query string from the URL.
    """
    category = request.args.get("category")
    type_ = request.args.get("type")
    search = request.args.get("search")
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    transactions = TransactionModel.get_all(
        user_id=current_user["id"],
        category=category,
        type_=type_,
        search=search,
        start_date=start_date,
        end_date=end_date
    )
    return jsonify({"transactions": transactions, "count": len(transactions)}), 200


def update_transaction(current_user, transaction_id):
    """
    PUT /api/transactions/<id>
    Updates an existing transaction.
    Only the owner can update their own transaction (enforced in the model).
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    type_ = data.get("type")
    amount = data.get("amount")
    category = data.get("category")
    description = data.get("description", "")
    date = data.get("date")

    if type_ not in ("income", "expense"):
        return jsonify({"error": "Type must be 'income' or 'expense'"}), 400

    if not amount or float(amount) <= 0:
        return jsonify({"error": "Amount must be positive"}), 400

    if category not in VALID_CATEGORIES:
        return jsonify({"error": "Invalid category"}), 400

    rows_affected = TransactionModel.update(
        transaction_id=transaction_id,
        user_id=current_user["id"],
        type_=type_,
        amount=float(amount),
        category=category,
        description=description,
        date=date
    )

    if rows_affected == 0:
        return jsonify({"error": "Transaction not found or not authorized"}), 404

    return jsonify({"message": "Transaction updated"}), 200


def delete_transaction(current_user, transaction_id):
    """
    DELETE /api/transactions/<id>
    Deletes a transaction owned by the current user.
    """
    rows_affected = TransactionModel.delete(transaction_id, current_user["id"])
    if rows_affected == 0:
        return jsonify({"error": "Transaction not found or not authorized"}), 404

    return jsonify({"message": "Transaction deleted"}), 200


def get_dashboard(current_user):
    """
    GET /api/transactions/dashboard
    Returns:
      - summary (total income, total expense, balance)
      - last 5 recent transactions
      - monthly chart data
      - category breakdown for pie chart
      - daily spending data (expense total per day)
    """
    summary = TransactionModel.get_summary(current_user["id"])
    recent = TransactionModel.get_all(current_user["id"])[:5]
    monthly = TransactionModel.get_monthly_data(current_user["id"])
    categories = TransactionModel.get_category_breakdown(current_user["id"])
    daily = TransactionModel.get_daily_data(current_user["id"])

    return jsonify({
        "summary": summary,
        "recent_transactions": recent,
        "monthly_data": monthly,
        "category_breakdown": categories,
        "daily_data": daily,
    }), 200


def archive_month(current_user):
    """
    POST /api/transactions/archive
    Archives the current active transactions if total_income == total_expense > 0.
    """
    summary = TransactionModel.get_summary(current_user["id"])
    if summary["total_income"] == summary["total_expense"] and summary["total_income"] > 0:
        import datetime
        group_name = f"History - {datetime.datetime.now().strftime('%B %Y')}"
        rows = TransactionModel.archive_active_transactions(current_user["id"], group_name)
        return jsonify({"message": f"Archived {rows} transactions", "group": group_name}), 200
    else:
        return jsonify({"error": "Income must equal expense and be greater than 0 to archive"}), 400


def get_history(current_user):
    """
    GET /api/transactions/history
    """
    groups = TransactionModel.get_history_groups(current_user["id"])
    for g in groups:
        g['transactions'] = TransactionModel.get_history_transactions(current_user["id"], g['archive_group'])
    return jsonify({"history": groups}), 200

def unarchive_month(current_user):
    """
    POST /api/transactions/unarchive
    Accepts JSON with { "group": "History - Month 202X" }
    """
    data = request.get_json()
    if not data or not data.get("group"):
        return jsonify({"error": "Group name is required"}), 400
    
    group_name = data["group"]
    rows = TransactionModel.unarchive_group(current_user["id"], group_name)
    if rows == 0:
        return jsonify({"error": "No transactions found for that group"}), 404
        
    return jsonify({"message": f"Successfully unarchived {rows} transactions from {group_name}"}), 200
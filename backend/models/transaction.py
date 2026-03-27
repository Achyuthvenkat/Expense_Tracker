# models/transaction.py
# The Transaction model handles all database operations for the transactions table.
# Every query is scoped by user_id so users can only see their own data.

from config.database import get_db_connection


class TransactionModel:

    @staticmethod
    def create(user_id, type_, amount, category, description, date):
        """
        Inserts a new transaction.
        Returns the new transaction's ID.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO transactions
               (user_id, type, amount, category, description, date)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (user_id, type_, amount, category, description, date)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()
        return new_id

    @staticmethod
    def get_all(user_id, category=None, type_=None, search=None,
                start_date=None, end_date=None):
        """
        Fetches all transactions for a user with optional filters.
        Filters are applied dynamically — only included if the caller passes them.
        'search' does a case-insensitive match on the description field.
        """
        conn = get_db_connection()
        cursor = conn.cursor()

        # Start with the base query; add WHERE clauses dynamically
        query = "SELECT * FROM transactions WHERE user_id = ?"
        params = [user_id]

        if category:
            query += " AND category = ?"
            params.append(category)

        if type_:
            query += " AND type = ?"
            params.append(type_)

        if search:
            # LIKE with % wildcards matches any substring
            query += " AND description LIKE ?"
            params.append(f"%{search}%")

        if start_date:
            query += " AND date >= ?"
            params.append(start_date)

        if end_date:
            query += " AND date <= ?"
            params.append(end_date)

        query += " ORDER BY date DESC, created_at DESC"

        cursor.execute(query, params)
        rows = cursor.fetchall()
        conn.close()
        # Convert sqlite3.Row objects to plain dicts so Flask can JSON-serialize them
        return [dict(row) for row in rows]

    @staticmethod
    def get_by_id(transaction_id, user_id):
        """
        Fetches a single transaction, but only if it belongs to user_id.
        This prevents one user from accessing another user's data.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM transactions WHERE id = ? AND user_id = ?",
            (transaction_id, user_id)
        )
        row = cursor.fetchone()
        conn.close()
        return dict(row) if row else None

    @staticmethod
    def update(transaction_id, user_id, type_, amount, category, description, date):
        """
        Updates a transaction's fields.
        The WHERE clause includes user_id for ownership check.
        Returns the number of rows affected (0 means not found or not owned).
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """UPDATE transactions
               SET type=?, amount=?, category=?, description=?, date=?
               WHERE id=? AND user_id=?""",
            (type_, amount, category, description, date, transaction_id, user_id)
        )
        conn.commit()
        rows_affected = cursor.rowcount
        conn.close()
        return rows_affected

    @staticmethod
    def delete(transaction_id, user_id):
        """
        Deletes a transaction owned by user_id.
        Returns rows affected (0 means not found).
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM transactions WHERE id = ? AND user_id = ?",
            (transaction_id, user_id)
        )
        conn.commit()
        rows_affected = cursor.rowcount
        conn.close()
        return rows_affected

    @staticmethod
    def get_summary(user_id):
        """
        Calculates total income, total expense, and balance for the dashboard.
        Uses SUM with CASE WHEN to calculate both in a single query pass.
        COALESCE converts NULL (when no rows exist) to 0.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """SELECT
                COALESCE(SUM(CASE WHEN type='income'  THEN amount ELSE 0 END), 0) AS total_income,
                COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END), 0) AS total_expense
               FROM transactions WHERE user_id = ?""",
            (user_id,)
        )
        row = cursor.fetchone()
        conn.close()
        total_income = row["total_income"]
        total_expense = row["total_expense"]
        return {
            "total_income": total_income,
            "total_expense": total_expense,
            "balance": total_income - total_expense
        }

    @staticmethod
    def get_monthly_data(user_id):
        """
        Returns income and expense totals grouped by month (YYYY-MM).
        Used for the monthly bar/line chart on the dashboard.
        strftime('%Y-%m', date) extracts the year-month string from the date column.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """SELECT
                strftime('%Y-%m', date) AS month,
                type,
                SUM(amount) AS total
               FROM transactions
               WHERE user_id = ?
               GROUP BY month, type
               ORDER BY month ASC""",
            (user_id,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]

    @staticmethod
    def get_category_breakdown(user_id):
        """
        Returns total expense per category.
        Used for the doughnut / pie chart showing where money is spent.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """SELECT category, SUM(amount) AS total
               FROM transactions
               WHERE user_id = ? AND type = 'expense'
               GROUP BY category
               ORDER BY total DESC""",
            (user_id,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]

    @staticmethod
    def get_daily_data(user_id):
        """
        Returns total expense per day for the user, ordered by most recent date first.
        Used for the daily spending breakdown table on the dashboard.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """SELECT date, SUM(amount) AS total
               FROM transactions
               WHERE user_id = ? AND type = 'expense'
               GROUP BY date
               ORDER BY date DESC""",
            (user_id,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
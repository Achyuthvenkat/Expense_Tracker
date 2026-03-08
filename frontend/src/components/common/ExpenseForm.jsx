// components/common/ExpenseForm.jsx
// Reusable form for adding OR editing a transaction.
// When 'initialData' is passed, it pre-fills all fields (edit mode).
// 'onSubmit' is called with the form data — the parent handles the API call.

import { useState } from "react";
import { CATEGORIES, todayStr } from "../../utils/formatters";

const EMPTY_FORM = {
  type: "expense",
  amount: "",
  category: "Food",
  description: "",
  date: todayStr(),
};

export default function ExpenseForm({ initialData = null, onSubmit, onCancel, loading }) {
  // If initialData is provided (edit mode), start with those values
  const [form, setForm] = useState(initialData || EMPTY_FORM);
  const [error, setError] = useState("");

  // Generic change handler — works for all input/select fields
  // e.target.name maps directly to the form state keys
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // prevent default browser form submission
    setError("");

    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError("Please enter a valid amount greater than 0");
      return;
    }

    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount) });
      if (!initialData) {
        setForm(EMPTY_FORM); // reset form after successful add
      }
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      {/* Type toggle */}
      <div style={styles.typeToggle}>
        {["expense", "income"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setForm((p) => ({ ...p, type: t }))}
            style={{
              ...styles.typeBtn,
              ...(form.type === t
                ? t === "income"
                  ? styles.typeBtnActiveIncome
                  : styles.typeBtnActiveExpense
                : {}),
            }}
          >
            {t === "income" ? "💰 Income" : "💸 Expense"}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div className="form-group">
        <label>Amount (₹)</label>
        <input
          type="number"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          placeholder="0.00"
          min="0.01"
          step="0.01"
          required
        />
      </div>

      {/* Category */}
      <div className="form-group">
        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div className="form-group">
        <label>Description (optional)</label>
        <input
          type="text"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="E.g. Monthly grocery run"
          maxLength={200}
        />
      </div>

      {/* Date */}
      <div className="form-group">
        <label>Date</label>
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div style={styles.btnRow}>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
          {loading ? "Saving..." : initialData ? "Update Transaction" : "Add Transaction"}
        </button>
      </div>
    </form>
  );
}

const styles = {
  form: { display: "flex", flexDirection: "column", gap: "1.1rem" },
  typeToggle: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" },
  typeBtn: {
    padding: "0.7rem",
    border: "2px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    background: "transparent",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.9rem",
    color: "var(--text-secondary)",
    transition: "all 0.2s",
  },
  typeBtnActiveExpense: {
    borderColor: "var(--danger)",
    background: "var(--danger-light)",
    color: "var(--danger)",
  },
  typeBtnActiveIncome: {
    borderColor: "var(--success)",
    background: "var(--success-light)",
    color: "var(--success)",
  },
  btnRow: { display: "flex", gap: "0.75rem", marginTop: "0.5rem" },
};
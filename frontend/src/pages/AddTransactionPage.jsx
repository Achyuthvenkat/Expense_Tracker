// pages/AddTransactionPage.jsx
// Simple page wrapping the ExpenseForm component.
// On submit, it calls the useTransactions hook's addTransaction method.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ExpenseForm from "../components/common/ExpenseForm";
import { useTransactions } from "../hooks/useTransactions";

export default function AddTransactionPage() {
  const { addTransaction } = useTransactions();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await addTransaction(data);
      setSuccess(true);
      // Show success message briefly, then redirect to transactions list
      setTimeout(() => navigate("/transactions"), 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page} className="fade-in">
      <h1 style={styles.title}>Add Transaction</h1>
      <p style={styles.subtitle}>Record a new income or expense</p>

      <div style={styles.formWrapper} className="card">
        {success ? (
          <div style={styles.success}>
            ✅ Transaction saved! Redirecting...
          </div>
        ) : (
          <ExpenseForm onSubmit={handleSubmit} loading={loading} />
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 540, margin: "0 auto" },
  title: { fontSize: "1.6rem", marginBottom: "0.25rem" },
  subtitle: { color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" },
  formWrapper: { padding: "2rem" },
  success: {
    textAlign: "center",
    padding: "2rem",
    color: "var(--success)",
    fontWeight: 600,
    fontSize: "1.1rem",
  },
};
// pages/TransactionsPage.jsx
// Full transaction history with:
//   - Search by description
//   - Filter by category and type
//   - Filter by date range
//   - Edit transaction (opens modal with pre-filled form)
//   - Delete transaction (with confirmation)
//   - CSV export

import { useEffect, useState } from "react";
import TransactionCard from "../components/common/TransactionCard";
import ExpenseForm from "../components/common/ExpenseForm";
import { useTransactions } from "../hooks/useTransactions";
import { CATEGORIES } from "../utils/formatters";

export default function TransactionsPage() {
  const { transactions, loading, fetchTransactions, updateTransaction, deleteTransaction } = useTransactions();

  // Filter state — each field corresponds to a query parameter
  const [filters, setFilters] = useState({
    search: "", category: "", type: "", start_date: "", end_date: "",
  });

  // Edit modal state
  const [editing, setEditing] = useState(null);  // null = modal closed, tx = modal open
  const [editLoading, setEditLoading] = useState(false);

  // Fetch transactions when filters change
  // The debounce prevents an API call on every keystroke in the search box
  useEffect(() => {
    const timer = setTimeout(() => {
      // Remove empty filter keys before sending
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== "")
      );
      fetchTransactions(params);
    }, 300); // 300ms debounce
    return () => clearTimeout(timer); // cleanup previous timer
  }, [filters, fetchTransactions]);

  const handleFilterChange = (e) =>
    setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleDelete = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      await deleteTransaction(id);
    }
  };

  const handleEditSubmit = async (data) => {
    setEditLoading(true);
    try {
      await updateTransaction(editing.id, data);
      setEditing(null);
    } finally {
      setEditLoading(false);
    }
  };

  // CSV Export — constructs a comma-separated string and triggers a download
  const exportCSV = () => {
    const headers = ["ID", "Date", "Type", "Category", "Description", "Amount"];
    const rows = transactions.map((t) => [
      t.id, t.date, t.type, t.category,
      `"${(t.description || "").replace(/"/g, '""')}"`,
      t.amount,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.page} className="fade-in">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Transactions</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            {transactions.length} record{transactions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={exportCSV}>
          📥 Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={styles.filtersCard}>
        <div style={styles.filtersGrid}>
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="🔍 Search description..."
          />
          <select name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select name="type" value={filters.type} onChange={handleFilterChange}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input
            type="date"
            name="start_date"
            value={filters.start_date}
            onChange={handleFilterChange}
            title="From date"
          />
          <input
            type="date"
            name="end_date"
            value={filters.end_date}
            onChange={handleFilterChange}
            title="To date"
          />
          <button
            className="btn btn-ghost"
            onClick={() => setFilters({ search: "", category: "", type: "", start_date: "", end_date: "" })}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Transaction List */}
      {loading ? (
        <div className="spinner" />
      ) : transactions.length === 0 ? (
        <div style={styles.empty} className="card">
          <p>No transactions found.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {transactions.map((t) => (
            <TransactionCard
              key={t.id}
              transaction={t}
              onEdit={() => setEditing(t)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div style={styles.overlay} onClick={() => setEditing(null)}>
          <div style={styles.modal} className="card" onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3>Edit Transaction</h3>
              <button onClick={() => setEditing(null)} style={styles.closeBtn}>✕</button>
            </div>
            <ExpenseForm
              initialData={{
                type: editing.type,
                amount: editing.amount,
                category: editing.category,
                description: editing.description || "",
                date: editing.date,
              }}
              onSubmit={handleEditSubmit}
              onCancel={() => setEditing(null)}
              loading={editLoading}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { display: "flex", flexDirection: "column", gap: "1.25rem" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  title: { fontSize: "1.6rem", marginBottom: "0.25rem" },
  filtersCard: { padding: "1rem 1.25rem" },
  filtersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "0.75rem",
    alignItems: "center",
  },
  list: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  empty: { textAlign: "center", padding: "3rem 1rem", color: "var(--text-muted)" },
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 500,
    padding: "1rem",
  },
  modal: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "2rem",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: "1.5rem",
  },
  closeBtn: {
    background: "transparent", border: "none",
    cursor: "pointer", fontSize: "1.2rem",
    color: "var(--text-muted)",
  },
};
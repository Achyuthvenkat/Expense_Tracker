// components/common/TransactionCard.jsx
// Renders a single transaction row.
// Props:
//   transaction — the transaction object from the API
//   onEdit      — callback when the Edit button is clicked
//   onDelete    — callback when the Delete button is clicked

import { formatCurrency, formatDate, CATEGORY_ICONS } from "../../utils/formatters";

export default function TransactionCard({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === "income";
  const icon = CATEGORY_ICONS[transaction.category] || "📦";

  return (
    <div style={styles.card} className="fade-in">
      {/* Left: Category icon + details */}
      <div style={styles.left}>
        <div style={styles.icon}>{icon}</div>
        <div>
          <div style={styles.description}>
            {transaction.description || transaction.category}
          </div>
          <div style={styles.meta}>
            <span className={`badge badge-${transaction.type}`}>
              {transaction.type}
            </span>
            <span style={styles.category}>{transaction.category}</span>
            <span style={styles.date}>{formatDate(transaction.date)}</span>
          </div>
        </div>
      </div>

      {/* Right: Amount + action buttons */}
      <div style={styles.right}>
        <div style={{ ...styles.amount, color: isIncome ? "var(--success)" : "var(--danger)" }}>
          {isIncome ? "+" : "-"}{formatCurrency(transaction.amount)}
        </div>
        <div style={styles.actions}>
          {onEdit && (
            <button onClick={() => onEdit(transaction)} style={styles.actionBtn} title="Edit">
              ✏️
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(transaction.id)}
              style={{ ...styles.actionBtn, color: "var(--danger)" }}
              title="Delete"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1rem 1.25rem",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    transition: "box-shadow 0.2s",
    cursor: "default",
  },
  left: { display: "flex", alignItems: "center", gap: "1rem", flex: 1 },
  icon: {
    width: 44, height: 44,
    borderRadius: "50%",
    background: "var(--bg-secondary)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "1.3rem",
    flexShrink: 0,
  },
  description: { fontWeight: 600, fontSize: "0.92rem", marginBottom: "0.25rem" },
  meta: { display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" },
  category: { fontSize: "0.78rem", color: "var(--text-muted)" },
  date: { fontSize: "0.78rem", color: "var(--text-muted)" },
  right: { display: "flex", alignItems: "center", gap: "1rem" },
  amount: { fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: "1rem", whiteSpace: "nowrap" },
  actions: { display: "flex", gap: "0.25rem" },
  actionBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "0.3rem",
    borderRadius: "var(--radius-sm)",
    fontSize: "1rem",
    transition: "background 0.2s",
    color: "var(--text-secondary)",
  },
};
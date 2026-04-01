// components/common/CategorySpendingList.jsx
// Visual list showing total spending per category with a progress bar.
// Props: data = [{ category: string, total: number }, ...]

import { CATEGORY_COLORS, CATEGORY_ICONS, formatCurrency } from "../../utils/formatters";

export default function CategorySpendingList({ data = [] }) {
  if (!data.length) {
    return (
      <div className="card" style={styles.emptyCard}>
        <p style={styles.emptyText}>No category spending yet.</p>
      </div>
    );
  }

  const grandTotal = data.reduce((sum, d) => sum + d.total, 0);
  const max = data[0].total; // data is already sorted by total DESC from backend

  return (
    <div className="card fade-in">
      <div style={styles.header}>
        <h3 style={styles.title}>💳 Spending by Category</h3>
        <span style={styles.grandTotal}>{formatCurrency(grandTotal)} total</span>
      </div>

      <div style={styles.list}>
        {data.map((item, i) => {
          const pct = max > 0 ? (item.total / max) * 100 : 0;
          const sharePct = grandTotal > 0 ? ((item.total / grandTotal) * 100).toFixed(1) : 0;
          const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];

          return (
            <div key={item.category} style={styles.row}>
              {/* Icon + Name */}
              <div style={styles.labelRow}>
                <span style={{ ...styles.iconBadge, background: color + "22", color }}>
                  {CATEGORY_ICONS[item.category] || "📦"}
                </span>
                <span style={styles.catName}>{item.category}</span>
                <span style={styles.share}>{sharePct}%</span>
                <span style={{ ...styles.amount, color }}>
                  {formatCurrency(item.total)}
                </span>
              </div>

              {/* Progress bar */}
              <div style={styles.barBg}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${pct}%`,
                    background: color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.25rem",
  },
  title: { fontSize: "1rem", margin: 0 },
  grandTotal: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "var(--text-secondary)",
  },
  list: { display: "flex", flexDirection: "column", gap: "1rem" },
  row: { display: "flex", flexDirection: "column", gap: "0.35rem" },
  labelRow: {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    flexShrink: 0,
  },
  catName: {
    flex: 1,
    fontSize: "0.88rem",
    fontWeight: 500,
    color: "var(--text-primary)",
  },
  share: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    fontWeight: 500,
  },
  amount: {
    fontWeight: 700,
    fontSize: "0.9rem",
    minWidth: 80,
    textAlign: "right",
  },
  barBg: {
    height: 6,
    borderRadius: 4,
    background: "var(--border)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
    transition: "width 0.5s ease",
  },
  emptyCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 100,
  },
  emptyText: { color: "var(--text-muted)", fontSize: "0.88rem" },
};

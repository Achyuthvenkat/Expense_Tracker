// components/common/DailySpendingTable.jsx
// Shows total spending per day as a card with a table.
// Props: data = [{ date: "YYYY-MM-DD", total: number }, ...]

import { useState } from "react";
import { formatCurrency } from "../../utils/formatters";

const PREVIEW_COUNT = 7;

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DailySpendingTable({ data = [] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? data : data.slice(0, PREVIEW_COUNT);

  if (!data.length) {
    return (
      <div className="card" style={styles.emptyCard}>
        <p style={styles.emptyText}>No daily spending data yet.</p>
      </div>
    );
  }

  // Highest single-day total (for the mini bar width)
  const max = Math.max(...data.map((d) => d.total));

  return (
    <div className="card fade-in">
      <div style={styles.header}>
        <h3 style={styles.title}>📅 Daily Spending</h3>
        <span style={styles.badge}>{data.length} days recorded</span>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ ...styles.th, width: "40%" }}>Date</th>
              <th style={styles.th}>Spending</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => {
              const pct = max > 0 ? (row.total / max) * 100 : 0;
              return (
                <tr key={row.date} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                  <td style={styles.td}>{formatDate(row.date)}</td>
                  <td style={styles.td}>
                    <div style={styles.barBg}>
                      <div
                        style={{
                          ...styles.barFill,
                          width: `${pct}%`,
                          background: pct > 75
                            ? "var(--danger)"
                            : pct > 40
                            ? "var(--warning, #f59e0b)"
                            : "var(--accent)",
                        }}
                      />
                    </div>
                  </td>
                  <td style={{ ...styles.td, textAlign: "right", fontWeight: 700, color: "var(--danger)" }}>
                    {formatCurrency(row.total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {data.length > PREVIEW_COUNT && (
        <button
          style={styles.toggleBtn}
          onClick={() => setShowAll((s) => !s)}
        >
          {showAll ? "Show less ▲" : `Show all ${data.length} days ▼`}
        </button>
      )}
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
  badge: {
    fontSize: "0.75rem",
    fontWeight: 600,
    color: "var(--text-muted)",
    background: "var(--bg-secondary, rgba(255,255,255,0.06))",
    padding: "0.25rem 0.75rem",
    borderRadius: "999px",
    border: "1px solid var(--border)",
  },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "0.55rem 0.75rem",
    fontSize: "0.75rem",
    fontWeight: 600,
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid var(--border)",
    textAlign: "left",
  },
  td: {
    padding: "0.65rem 0.75rem",
    fontSize: "0.88rem",
    verticalAlign: "middle",
  },
  rowEven: { background: "transparent" },
  rowOdd: { background: "rgba(255,255,255,0.03)" },
  barBg: {
    height: 6,
    borderRadius: 4,
    background: "var(--border)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
    transition: "width 0.4s ease",
  },
  toggleBtn: {
    marginTop: "1rem",
    background: "none",
    border: "none",
    color: "var(--accent)",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
    padding: 0,
  },
  emptyCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 100,
  },
  emptyText: { color: "var(--text-muted)", fontSize: "0.88rem" },
};

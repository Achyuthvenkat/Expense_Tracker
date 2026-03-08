// components/charts/MonthlyChart.jsx
// Bar chart showing monthly income vs expense.
// Uses Recharts — a React-friendly charting library built on D3.
//
// The 'monthly_data' from the API looks like:
//   [{ month: "2024-01", type: "income", total: 5000 }, ...]
// We transform this into Recharts format:
//   [{ month: "Jan 24", income: 5000, expense: 3000 }, ...]

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";

function transformData(rawData) {
  // Build a map of month -> { income, expense }
  const map = {};
  rawData.forEach(({ month, type, total }) => {
    if (!map[month]) map[month] = { month, income: 0, expense: 0 };
    map[month][type] = total;
  });

  // Sort by month string (YYYY-MM sorts lexicographically = chronologically)
  return Object.values(map)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((item) => ({
      ...item,
      // Format "2024-01" → "Jan 24"
      month: new Date(item.month + "-01").toLocaleDateString("en-US", {
        month: "short", year: "2-digit"
      }),
    }));
}

// Custom tooltip shown on hover
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={styles.tooltip}>
      <p style={{ fontWeight: 700, marginBottom: "0.4rem" }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, fontSize: "0.85rem" }}>
          {p.name}: ₹{p.value.toLocaleString("en-IN")}
        </p>
      ))}
    </div>
  );
}

export default function MonthlyChart({ data = [] }) {
  const chartData = transformData(data);

  if (!chartData.length) {
    return <div style={styles.empty}>No data yet. Add transactions to see the chart.</div>;
  }

  return (
    <div className="card">
      <h3 style={styles.title}>Monthly Overview</h3>
      {/* ResponsiveContainer makes the chart fill its parent's width */}
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--text-muted)" }} />
          <YAxis tick={{ fontSize: 12, fill: "var(--text-muted)" }} tickFormatter={(v) => `₹${v/1000}k`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  title: { marginBottom: "1.25rem", fontSize: "1rem" },
  empty: { color: "var(--text-muted)", textAlign: "center", padding: "2rem" },
  tooltip: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    padding: "0.75rem 1rem",
    boxShadow: "var(--shadow-lg)",
  },
};
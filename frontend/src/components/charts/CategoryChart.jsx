// components/charts/CategoryChart.jsx
// Doughnut (Pie) chart showing spending by category.
// Uses Recharts PieChart. Each slice = one expense category.

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CATEGORY_COLORS, CATEGORY_ICONS, formatCurrency } from "../../utils/formatters";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div style={styles.tooltip}>
      <span>{CATEGORY_ICONS[name] || "📦"} </span>
      <strong>{name}:</strong> {formatCurrency(value)}
    </div>
  );
}

export default function CategoryChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="card" style={{ minHeight: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>No expenses to display.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 style={styles.title}>Spending by Category</h3>
      <ResponsiveContainer width="100%" height={260}>
        {/* innerRadius makes it a doughnut */}
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="category"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
          >
            {data.map((entry, index) => (
              <Cell
                key={entry.category}
                fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => `${CATEGORY_ICONS[value] || ""} ${value}`}
            wrapperStyle={{ fontSize: "0.8rem" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  title: { marginBottom: "1.25rem", fontSize: "1rem" },
  tooltip: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    padding: "0.6rem 1rem",
    fontSize: "0.85rem",
  },
};
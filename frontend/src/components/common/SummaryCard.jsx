// components/common/SummaryCard.jsx
// A single stat card shown at the top of the Dashboard.
// Props: title, value, icon, color ("success" | "danger" | "accent")

import { formatCurrency } from "../../utils/formatters";

export default function SummaryCard({ title, value, icon, color = "accent" }) {
  const colorMap = {
    success: { bg: "var(--success-light)", text: "var(--success)" },
    danger:  { bg: "var(--danger-light)",  text: "var(--danger)" },
    accent:  { bg: "var(--accent-light)",  text: "var(--accent)" },
  };

  const { bg, text } = colorMap[color] || colorMap.accent;

  return (
    <div className="card fade-in" style={styles.card}>
      <div style={{ ...styles.iconBox, background: bg }}>
        <span style={{ fontSize: "1.5rem" }}>{icon}</span>
      </div>
      <div>
        <p style={styles.title}>{title}</p>
        <p style={{ ...styles.value, color: text }}>{formatCurrency(value)}</p>
      </div>
    </div>
  );
}

const styles = {
  card: { display: "flex", alignItems: "center", gap: "1.25rem" },
  iconBox: {
    width: 56, height: 56,
    borderRadius: "var(--radius)",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  title: { fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "0.2rem", fontWeight: 500 },
  value: { fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: "1.4rem" },
};
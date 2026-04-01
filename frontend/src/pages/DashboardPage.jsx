// pages/DashboardPage.jsx
// Main dashboard. Fetches summary + chart data from GET /api/transactions/dashboard.
// Shows: balance cards, recent transactions, monthly chart, category breakdown,
//        daily spending table, and category spending list.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import SummaryCard from "../components/common/SummaryCard";
import TransactionCard from "../components/common/TransactionCard";
import MonthlyChart from "../components/charts/MonthlyChart";
import CategoryChart from "../components/charts/CategoryChart";
import DailySpendingTable from "../components/common/DailySpendingTable";
import CategorySpendingList from "../components/common/CategorySpendingList";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = () => {
    setLoading(true);
    api.get("/transactions/dashboard")
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load dashboard data"))
      .finally(() => setLoading(false));
  };

  const handleArchive = async () => {
    if (!window.confirm("Are you sure you want to archive the current month's transactions?")) return;
    try {
      await api.post("/transactions/archive");
      alert("Month archived successfully!");
      fetchData(); // refresh dashboard
    } catch (err) {
      alert(err.response?.data?.error || "Failed to archive");
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // empty array = run once on mount

  if (loading) return <div className="spinner" />;
  if (error) return <p style={{ color: "var(--danger)", padding: "2rem" }}>{error}</p>;

  const { summary, recent_transactions, monthly_data, category_breakdown, daily_data } = data;

  return (
    <div style={styles.page} className="fade-in">
      <div style={styles.greetingContainer}>
        <div style={styles.greeting}>
          <h1 style={styles.greetingText}>
            Good {getTimeOfDay()}, {user?.username} 👋
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Here's your financial summary
          </p>
        </div>
        {summary.total_income > 0 && summary.total_income === summary.total_expense && (
          <button 
            onClick={handleArchive} 
            className="btn btn-primary"
            style={{ alignSelf: "center", backgroundColor: "var(--accent)", color: "white" }}
          >
            Archive Month
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <SummaryCard
          title="Total Balance"
          value={summary.balance}
          icon="🏦"
          color={summary.balance >= 0 ? "accent" : "danger"}
        />
        <SummaryCard title="Total Income" value={summary.total_income} icon="💰" color="success" />
        <SummaryCard title="Total Expense" value={summary.total_expense} icon="💸" color="danger" />
      </div>

      {/* Charts */}
      <div style={styles.chartsGrid}>
        <MonthlyChart data={monthly_data} />
        <CategoryChart data={category_breakdown} />
      </div>

      {/* Daily Spending + Category List side by side */}
      <div style={styles.insightsGrid}>
        <DailySpendingTable data={daily_data} />
        <CategorySpendingList data={category_breakdown} />
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div style={styles.sectionHeader}>
          <h3>Recent Transactions</h3>
          <Link to="/transactions" style={styles.viewAll}>View all →</Link>
        </div>
        {recent_transactions.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No transactions yet.</p>
            <Link to="/add" className="btn btn-primary" style={{ marginTop: "1rem", textDecoration: "none" }}>
              Add your first transaction
            </Link>
          </div>
        ) : (
          <div style={styles.list}>
            {recent_transactions.map((t) => (
              <TransactionCard key={t.id} transaction={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

const styles = {
  page: { display: "flex", flexDirection: "column", gap: "1.5rem" },
  greetingContainer: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  greeting: { marginBottom: "0.5rem" },
  greetingText: { fontSize: "1.6rem" },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "1rem",
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "1rem",
  },
  insightsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "1rem",
  },
  sectionHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: "1rem",
  },
  viewAll: { color: "var(--accent)", textDecoration: "none", fontSize: "0.88rem", fontWeight: 600 },
  list: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  emptyState: { textAlign: "center", padding: "2rem 1rem", color: "var(--text-muted)" },
};
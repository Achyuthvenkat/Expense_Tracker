import { useEffect, useState } from "react";
import api from "../utils/api";
import TransactionCard from "../components/common/TransactionCard";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedGroups, setExpandedGroups] = useState({});

  const fetchHistory = () => {
    setLoading(true);
    api.get("/transactions/history")
      .then((res) => setHistory(res.data.history))
      .catch((err) => setError("Failed to load history"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleUnarchive = async (e, groupName) => {
    e.stopPropagation(); // prevent expanding/collapsing the group
    if (!window.confirm(`Are you sure you want to unarchive "${groupName}"? These transactions will return to your active dashboard.`)) return;
    
    try {
      await api.post("/transactions/unarchive", { group: groupName });
      alert("Group unarchived successfully!");
      fetchHistory();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to unarchive group");
    }
  };

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  if (loading) return <div className="spinner" />;
  if (error) return <p style={{ color: "var(--danger)", padding: "2rem" }}>{error}</p>;

  return (
    <div style={styles.page} className="fade-in">
      <div style={styles.header}>
        <h1 style={{ fontSize: "1.6rem" }}>Transaction History</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Your safely archived, balanced months are stored here.
        </p>
      </div>

      {history.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No archived history yet.</p>
        </div>
      ) : (
        <div style={styles.historyList}>
          {history.map((group) => {
            const isExpanded = expandedGroups[group.archive_group];
            return (
              <div key={group.archive_group} className="card" style={styles.groupCard}>
                <div 
                  style={styles.groupHeader} 
                  onClick={() => toggleGroup(group.archive_group)}
                >
                  <div>
                    <h3 style={styles.groupTitle}>{group.archive_group}</h3>
                    <div style={styles.groupSummary}>
                      <span style={{ color: "var(--success)" }}>Income: ${group.total_income}</span>
                      <span style={{ color: "var(--danger)" }}>Expense: ${group.total_expense}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                    <button 
                      onClick={(e) => handleUnarchive(e, group.archive_group)}
                      className="btn btn-outline"
                      style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem", borderColor: "var(--accent)", color: "var(--accent)" }}
                    >
                      Unarchive
                    </button>
                    <div style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
                      {isExpanded ? "▲" : "▼"}
                    </div>
                  </div>
                </div>
                
                {isExpanded && (
                  <div style={styles.transactionList}>
                    {group.transactions.map(t => (
                      <TransactionCard key={t.id} transaction={t} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { display: "flex", flexDirection: "column", gap: "1.5rem" },
  header: { marginBottom: "0.5rem" },
  emptyState: { textAlign: "center", padding: "3rem", color: "var(--text-muted)" },
  historyList: { display: "flex", flexDirection: "column", gap: "1rem" },
  groupCard: { padding: "0" },
  groupHeader: { 
    padding: "1.25rem", 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center",
    cursor: "pointer",
    userSelect: "none"
  },
  groupTitle: { fontSize: "1.2rem", margin: 0, paddingBottom: "0.25rem" },
  groupSummary: { display: "flex", gap: "1rem", fontSize: "0.9rem", fontWeight: 500 },
  transactionList: { 
    padding: "0 1.25rem 1.25rem 1.25rem", 
    display: "flex", 
    flexDirection: "column", 
    gap: "0.75rem",
    borderTop: "1px solid var(--border-color)",
    paddingTop: "1rem"
  }
};

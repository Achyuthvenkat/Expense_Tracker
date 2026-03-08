// hooks/useTransactions.js
// Custom hook that wraps all transaction API calls.
// Components import this hook instead of calling api.js directly,
// keeping fetching logic out of UI components.

import { useState, useCallback } from "react";
import api from "../utils/api";

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetches all transactions with optional filter params.
   * params example: { category: "Food", type: "expense", search: "pizza" }
   * axios converts the params object into a query string automatically.
   */
  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/transactions", { params });
      setTransactions(res.data.transactions);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load transactions");
    } finally {
      setLoading(false); // always runs, success or failure
    }
  }, []);

  /**
   * Sends a POST to create a new transaction.
   * On success, re-fetches the full list so the UI is up to date.
   */
  const addTransaction = useCallback(async (data) => {
    const res = await api.post("/transactions", data);
    await fetchTransactions();
    return res.data;
  }, [fetchTransactions]);

  /**
   * Sends a PUT to update an existing transaction by ID.
   */
  const updateTransaction = useCallback(async (id, data) => {
    const res = await api.put(`/transactions/${id}`, data);
    await fetchTransactions();
    return res.data;
  }, [fetchTransactions]);

  /**
   * Sends a DELETE to remove a transaction by ID.
   */
  const deleteTransaction = useCallback(async (id) => {
    const res = await api.delete(`/transactions/${id}`);
    // Optimistic update: remove from local state immediately
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    return res.data;
  }, []);

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
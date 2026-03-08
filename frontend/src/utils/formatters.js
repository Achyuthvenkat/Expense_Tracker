// utils/formatters.js
// Small utility functions shared across the app.

/**
 * Formats a number as Indian Rupees currency.
 * Example: formatCurrency(1234.5) → "₹1,234.50"
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formats a date string (YYYY-MM-DD) into a readable form.
 * Example: formatDate("2024-03-15") → "Mar 15, 2024"
 */
export const formatDate = (dateStr) => {
  const date = new Date(dateStr + "T00:00:00"); // force local timezone
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Returns today's date as a YYYY-MM-DD string.
 * Used as the default value for date inputs.
 */
export const todayStr = () => {
  return new Date().toISOString().split("T")[0];
};

/** Category icons map — maps category names to emoji */
export const CATEGORY_ICONS = {
  Food: "🍔",
  Transport: "🚗",
  Shopping: "🛍️",
  Bills: "💡",
  Entertainment: "🎮",
  Health: "💊",
  Education: "📚",
  Travel: "✈️",
  Salary: "💰",
  Freelance: "💻",
  Investment: "📈",
  Other: "📦",
};

export const CATEGORIES = Object.keys(CATEGORY_ICONS);

/** Color palette for charts — one color per category */
export const CATEGORY_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444",
  "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6",
  "#f97316", "#84cc16", "#06b6d4", "#a78bfa",
];
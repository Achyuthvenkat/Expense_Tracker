// components/common/Navbar.jsx
// Sidebar navigation for desktop, top bar for mobile.
// Uses React Router's <NavLink> which automatically adds an "active" class
// to the link that matches the current URL.

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/dashboard",    icon: "📊", label: "Dashboard" },
  { to: "/transactions", icon: "📋", label: "Transactions" },
  { to: "/add",          icon: "➕", label: "Add Transaction" },
  { to: "/history",      icon: "📜", label: "History" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* === SIDEBAR (desktop) === */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>💸</span>
          <span style={styles.logoText}>ExpenseIQ</span>
        </div>

        <nav style={styles.nav}>
          {NAV_LINKS.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={styles.bottomSection}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div style={styles.userName}>{user?.username}</div>
              <div style={styles.userEmail}>{user?.email}</div>
            </div>
          </div>

          <button onClick={toggleTheme} style={styles.themeBtn}>
            {isDark ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button onClick={handleLogout} style={{ ...styles.navLink, ...styles.logoutBtn }}>
            <span>🚪</span><span>Logout</span>
          </button>
        </div>
      </aside>

      {/* === TOP BAR (mobile) === */}
      <header style={styles.mobileHeader}>
        <span style={styles.logoText}>💸 ExpenseIQ</span>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button onClick={toggleTheme} style={styles.iconBtn}>{isDark ? "☀️" : "🌙"}</button>
          <button onClick={() => setMenuOpen(!menuOpen)} style={styles.iconBtn}>☰</button>
        </div>
      </header>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          {NAV_LINKS.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              <span>{icon}</span><span>{label}</span>
            </NavLink>
          ))}
          <button onClick={handleLogout} style={{ ...styles.navLink, ...styles.logoutBtn }}>
            🚪 Logout
          </button>
        </div>
      )}
    </>
  );
}

// Inline styles using CSS variables (these are read at render time so dark mode works)
const styles = {
  sidebar: {
    position: "fixed",
    top: 0, left: 0,
    width: 260,
    height: "100vh",
    background: "var(--bg-card)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    padding: "1.5rem 1rem",
    zIndex: 100,
    overflowY: "auto",
  },
  logo: {
    display: "flex", alignItems: "center", gap: "0.6rem",
    marginBottom: "2rem", padding: "0 0.5rem",
  },
  logoIcon: { fontSize: "1.6rem" },
  logoText: { fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "var(--accent)" },
  nav: { flex: 1, display: "flex", flexDirection: "column", gap: "0.3rem" },
  navLink: {
    display: "flex", alignItems: "center", gap: "0.75rem",
    padding: "0.7rem 1rem",
    borderRadius: "var(--radius-sm)",
    textDecoration: "none",
    color: "var(--text-secondary)",
    fontSize: "0.92rem",
    fontWeight: 500,
    transition: "all 0.2s",
    border: "none", background: "transparent", cursor: "pointer",
    width: "100%",
  },
  navLinkActive: {
    background: "var(--accent-light)",
    color: "var(--accent)",
    fontWeight: 600,
  },
  bottomSection: { display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "auto" },
  userInfo: {
    display: "flex", alignItems: "center", gap: "0.75rem",
    padding: "0.75rem",
    background: "var(--bg-secondary)",
    borderRadius: "var(--radius-sm)",
    marginBottom: "0.5rem",
  },
  avatar: {
    width: 36, height: 36,
    borderRadius: "50%",
    background: "var(--accent)",
    color: "white",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 700, fontSize: "1rem",
    flexShrink: 0,
  },
  userName: { fontWeight: 600, fontSize: "0.88rem", color: "var(--text-primary)" },
  userEmail: { fontSize: "0.75rem", color: "var(--text-muted)" },
  themeBtn: {
    padding: "0.6rem 1rem",
    background: "var(--bg-secondary)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    cursor: "pointer",
    color: "var(--text-secondary)",
    fontSize: "0.85rem",
    textAlign: "left",
  },
  logoutBtn: { color: "var(--danger)", marginTop: "0.25rem" },
  mobileHeader: {
    display: "none",
    position: "fixed",
    top: 0, left: 0, right: 0,
    height: 56,
    background: "var(--bg-card)",
    borderBottom: "1px solid var(--border)",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 1rem",
    zIndex: 200,
  },
  mobileMenu: {
    display: "none",
    position: "fixed",
    top: 56, left: 0, right: 0,
    background: "var(--bg-card)",
    borderBottom: "1px solid var(--border)",
    flexDirection: "column",
    padding: "0.5rem",
    zIndex: 199,
  },
  iconBtn: {
    background: "transparent", border: "none", fontSize: "1.2rem", cursor: "pointer",
  },
};

// Apply mobile styles via a style tag (simpler than a CSS module for a single component)
const mobileStyles = document.createElement("style");
mobileStyles.innerHTML = `
  @media (max-width: 768px) {
    aside[style] { display: none !important; }
    header[style*="mobileHeader"] { display: flex !important; }
  }
`;
document.head.appendChild(mobileStyles);
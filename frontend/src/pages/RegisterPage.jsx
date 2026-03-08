// pages/RegisterPage.jsx
// Registration form. Calls POST /api/auth/register.
// On success, auto-logs the user in (server returns a token).

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register", {
        username: form.username,
        email: form.email,
        password: form.password,
      });
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="card fade-in">
        <div style={styles.header}>
          <span style={styles.logo}>💸</span>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Start tracking your finances today.</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label>Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="johndoe"
              required
              minLength={3}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 6 characters"
              required
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirm"
              value={form.confirm}
              onChange={handleChange}
              placeholder="Repeat your password"
              required
            />
          </div>

          {error && (
            <p className="error-msg" style={styles.errorBox}>{error}</p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={styles.submitBtn}
          >
            {loading ? "Creating account..." : "Create Account →"}
          </button>
        </form>

        <p style={styles.switchText}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",   // ← already there but not working
  background: "var(--bg-primary)",
  padding: "1rem",
  width: "100%",              // ← ADD THIS
},
  card: { width: "100%", maxWidth: 420, padding: "2.5rem" },
  header: { textAlign: "center", marginBottom: "2rem" },
  logo: { fontSize: "2.5rem" },
  title: { fontSize: "1.8rem", marginTop: "0.5rem" },
  subtitle: { color: "var(--text-secondary)", marginTop: "0.4rem", fontSize: "0.9rem" },
  form: { display: "flex", flexDirection: "column", gap: "1rem" },
  errorBox: {
    background: "var(--danger-light)",
    color: "var(--danger)",
    padding: "0.6rem 1rem",
    borderRadius: "var(--radius-sm)",
    fontSize: "0.85rem",
  },
  submitBtn: { width: "100%", padding: "0.75rem", justifyContent: "center", marginTop: "0.5rem" },
  switchText: { textAlign: "center", marginTop: "1.5rem", color: "var(--text-muted)", fontSize: "0.88rem" },
  link: { color: "var(--accent)", fontWeight: 600, textDecoration: "none" },
};
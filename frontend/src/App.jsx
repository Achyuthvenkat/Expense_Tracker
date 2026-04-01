// App.jsx
// Root component. Sets up React Router with all routes.
// Protected routes are wrapped in <ProtectedRoute> — unauthenticated users
// are redirected to /login automatically.
//
// Route structure:
//   /             → redirect to /dashboard
//   /login        → LoginPage (public)
//   /register     → RegisterPage (public)
//   /dashboard    → DashboardPage (protected)
//   /add          → AddTransactionPage (protected)
//   /transactions → TransactionsPage (protected)

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Navbar from "./components/common/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AddTransactionPage from "./pages/AddTransactionPage";
import TransactionsPage from "./pages/TransactionsPage";
import HistoryPage from "./pages/HistoryPage";
import "./styles/globals.css";

// Layout component — renders the sidebar + main content wrapper for protected pages
function AppLayout({ children }) {
  return (
    <div className="page-layout">
      <Navbar />
      <main className="main-content">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    // ThemeProvider and AuthProvider wrap everything so all components
    // can access theme and auth state via useTheme() / useAuth()
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes — no sidebar */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes — wrapped in sidebar layout */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout><DashboardPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/add"
              element={
                <ProtectedRoute>
                  <AppLayout><AddTransactionPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <AppLayout><TransactionsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <AppLayout><HistoryPage /></AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all: redirect / to /dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
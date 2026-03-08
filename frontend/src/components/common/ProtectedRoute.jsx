// components/common/ProtectedRoute.jsx
// Wraps any route that requires the user to be logged in.
// If the user is NOT authenticated, it redirects them to /login.
// React Router's <Navigate> component handles the redirect.

import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  // isAuthenticated is true if a JWT token exists in localStorage
  if (!isAuthenticated) {
    // 'replace' replaces the current history entry so the user
    // can't click the back button to go back to the protected page
    return <Navigate to="/login" replace />;
  }

  return children;
}
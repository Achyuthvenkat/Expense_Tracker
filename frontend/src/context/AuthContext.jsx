// context/AuthContext.jsx
// React Context provides global state that any component can access
// without prop-drilling. Here we store the logged-in user and token.
//
// useContext(AuthContext) anywhere in the app gives you:
//   { user, token, login, logout, isAuthenticated }

import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initialize state from localStorage so the user stays logged in on refresh
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem("token"));

  /**
   * Called after a successful login or register API call.
   * Saves the token + user to both state and localStorage.
   */
  const login = useCallback((userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", jwtToken);
  }, []);

  /**
   * Clears everything — called when the user clicks "Logout".
   */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Custom hook — import useAuth() instead of useContext(AuthContext) */
export function useAuth() {
  return useContext(AuthContext);
}
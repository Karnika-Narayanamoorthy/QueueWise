import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchMe } from '../api.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'qw_token';

/**
 * AuthProvider
 * Wraps the whole app. Exposes auth state and actions via context.
 *
 * State shape:
 *   user     — { _id, name, email, role } or null
 *   token    — JWT string or null
 *   loading  — true while /api/auth/me is in-flight on mount
 */
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  // On mount (or when token changes) rehydrate user from /api/auth/me
  // so a page refresh keeps the session alive.
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe(token)
      .then(({ user }) => setUser(user))
      .catch(() => {
        // Token is invalid or expired — clear it
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  /** Called after a successful login or register response */
  const loginSuccess = useCallback(({ token: newToken, user: newUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  /** Clear session */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    loginSuccess,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Convenience hook — throws if used outside AuthProvider */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

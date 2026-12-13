import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Dashboard    from './pages/Dashboard.jsx';
import LoginPage    from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AdminPage    from './pages/AdminPage.jsx';

// ── Route guards ──────────────────────────────────────────────────────────────

/** Redirect to /login if not authenticated; preserve intended destination */
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="loading-text" style={{ padding: '2rem' }}>Loading…</p>;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

/** Redirect to / if not an admin */
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="loading-text" style={{ padding: '2rem' }}>Loading…</p>;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

// ── Nav ───────────────────────────────────────────────────────────────────────

function SiteNav() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  return (
    <nav className="site-nav" aria-label="Site navigation">
      <div className="container site-nav__inner">
        <Link to="/" className="site-nav__brand" aria-label="QueueWise home">
          <svg aria-hidden="true" focusable="false" width="24" height="24"
               viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="currentColor" />
            <text x="6" y="23" fontSize="20" fontFamily="sans-serif" fill="white">Q</text>
          </svg>
          <span>QueueWise</span>
        </Link>

        <div className="site-nav__actions">
          {isAdmin && (
            <Link to="/admin" className="btn btn--ghost btn--sm">
              Admin
            </Link>
          )}

          {isAuthenticated ? (
            <>
              <span className="site-nav__user" aria-label={`Signed in as ${user?.name}`}>
                {user?.name}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={logout}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn--ghost btn--sm">Sign in</Link>
              <Link to="/register" className="btn btn--primary btn--sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ── App shell ─────────────────────────────────────────────────────────────────

function AppShell() {
  return (
    <div className="app">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <SiteNav />
      <div id="main-content">
        <Routes>
          <Route path="/"         element={<Dashboard />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin"    element={
            <AdminRoute><AdminPage /></AdminRoute>
          } />
          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <footer className="site-footer">
        <div className="container">
          <p>QueueWise &mdash; helping students make smarter trips across campus.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { loginSuccess, isAuthenticated } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from ?? '/';

  const [fields,      setFields]      = useState({ email: '', password: '' });
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  const emailRef = useRef(null);
  useEffect(() => { emailRef.current?.focus(); }, []);

  // If already logged in, redirect immediately
  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((p) => ({ ...p, [name]: value }));
    if (errors[name])  setErrors((p) => ({ ...p, [name]: '' }));
    if (serverError)   setServerError('');
  }

  function validate() {
    const e = {};
    if (!fields.email.trim())    e.email    = 'Email is required.';
    if (!fields.password)        e.password = 'Password is required.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length) { setErrors(ve); return; }

    setSubmitting(true);
    try {
      const data = await loginUser(fields);
      loginSuccess(data);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <h1 className="auth-panel__title">Sign in</h1>
        <p className="auth-panel__sub">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create one</Link>
        </p>

        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`form-control${errors.email ? ' form-control--error' : ''}`}
              value={fields.email}
              onChange={handleChange}
              ref={emailRef}
              aria-required="true"
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && (
              <p id="login-email-error" className="form-error" role="alert">{errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              className={`form-control${errors.password ? ' form-control--error' : ''}`}
              value={fields.password}
              onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.password ? 'login-password-error' : undefined}
            />
            {errors.password && (
              <p id="login-password-error" className="form-error" role="alert">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

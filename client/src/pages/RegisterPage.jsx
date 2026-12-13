import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { loginSuccess, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [fields,      setFields]      = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  const nameRef = useRef(null);
  useEffect(() => { nameRef.current?.focus(); }, []);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((p) => ({ ...p, [name]: value }));
    if (errors[name])  setErrors((p) => ({ ...p, [name]: '' }));
    if (serverError)   setServerError('');
  }

  function validate() {
    const e = {};
    if (!fields.name.trim())
      e.name = 'Name is required.';
    if (!fields.email.trim() || !/^\S+@\S+\.\S+$/.test(fields.email))
      e.email = 'A valid email is required.';
    if (fields.password.length < 6)
      e.password = 'Password must be at least 6 characters.';
    if (fields.password !== fields.confirm)
      e.confirm = 'Passwords do not match.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length) { setErrors(ve); return; }

    setSubmitting(true);
    try {
      const data = await registerUser({
        name: fields.name.trim(),
        email: fields.email.trim(),
        password: fields.password,
      });
      loginSuccess(data);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <h1 className="auth-panel__title">Create account</h1>
        <p className="auth-panel__sub">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>

        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">
              Name <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="reg-name" name="name" type="text" autoComplete="name"
              className={`form-control${errors.name ? ' form-control--error' : ''}`}
              value={fields.name} onChange={handleChange}
              ref={nameRef} aria-required="true"
              aria-describedby={errors.name ? 'reg-name-error' : undefined}
            />
            {errors.name && <p id="reg-name-error" className="form-error" role="alert">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Email <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="reg-email" name="email" type="email" autoComplete="email"
              className={`form-control${errors.email ? ' form-control--error' : ''}`}
              value={fields.email} onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.email ? 'reg-email-error' : undefined}
            />
            {errors.email && <p id="reg-email-error" className="form-error" role="alert">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">
              Password <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="reg-password" name="password" type="password" autoComplete="new-password"
              className={`form-control${errors.password ? ' form-control--error' : ''}`}
              value={fields.password} onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.password ? 'reg-password-error' : 'reg-password-hint'}
            />
            <p id="reg-password-hint" className="form-hint">At least 6 characters</p>
            {errors.password && <p id="reg-password-error" className="form-error" role="alert">{errors.password}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm" className="form-label">
              Confirm password <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="reg-confirm" name="confirm" type="password" autoComplete="new-password"
              className={`form-control${errors.confirm ? ' form-control--error' : ''}`}
              value={fields.confirm} onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.confirm ? 'reg-confirm-error' : undefined}
            />
            {errors.confirm && <p id="reg-confirm-error" className="form-error" role="alert">{errors.confirm}</p>}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
}

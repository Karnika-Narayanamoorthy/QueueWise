import React, { useState, useEffect, useRef } from 'react';
import { createReport } from '../api.js';

const SERVICES = [
  { id: 'cafeteria',      label: 'Cafeteria' },
  { id: 'library',        label: 'Library Help Desk' },
  { id: 'student-office', label: 'Student Office' },
  { id: 'health-center',  label: 'Health Center' },
  { id: 'it-support',     label: 'IT Support' },
];

const EMPTY = {
  serviceId: '',
  queueLength: '',
  estimatedWaitMinutes: '',
  note: '',
};

/**
 * ReportForm
 *
 * Props:
 *   initialServiceId — pre-select a service (from clicking a card's "Report" button)
 *   onSuccess(report) — called after a successful save
 *   onCancel()        — called when the user cancels
 */
export default function ReportForm({ initialServiceId = '', onSuccess, onCancel, token }) {
  const [fields, setFields]       = useState({ ...EMPTY, serviceId: initialServiceId });
  const [errors, setErrors]       = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Focus the first focusable element when the form mounts
  const firstInputRef = useRef(null);
  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    // Clear the field error as the user types
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  }

  // ── Client-side validation ────────────────────────────────────────────────

  function validate() {
    const e = {};

    if (!fields.serviceId) {
      e.serviceId = 'Please select a service.';
    }

    const ql = Number(fields.queueLength);
    if (fields.queueLength === '') {
      e.queueLength = 'People waiting is required.';
    } else if (!Number.isFinite(ql) || !Number.isInteger(ql)) {
      e.queueLength = 'Enter a whole number.';
    } else if (ql < 0 || ql > 500) {
      e.queueLength = 'Must be between 0 and 500.';
    }

    const ew = Number(fields.estimatedWaitMinutes);
    if (fields.estimatedWaitMinutes === '') {
      e.estimatedWaitMinutes = 'Estimated wait is required.';
    } else if (!Number.isFinite(ew) || !Number.isInteger(ew)) {
      e.estimatedWaitMinutes = 'Enter a whole number of minutes.';
    } else if (ew < 0 || ew > 360) {
      e.estimatedWaitMinutes = 'Must be between 0 and 360 minutes.';
    }

    if (fields.note.length > 200) {
      e.note = `Note must be 200 characters or fewer (currently ${fields.note.length}).`;
    }

    return e;
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const { report } = await createReport({
        serviceId: fields.serviceId,
        queueLength: Number(fields.queueLength),
        estimatedWaitMinutes: Number(fields.estimatedWaitMinutes),
        note: fields.note.trim(),
      }, token);
      onSuccess(report);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const noteCharsLeft = 200 - fields.note.length;

  return (
    <div className="form-overlay" role="dialog" aria-modal="true" aria-label="Report a queue">
      <div className="form-panel">
        <h2 className="form-panel__title">Report a queue</h2>

        {serverError && (
          <div className="alert alert--error" role="alert">
            <strong>Could not save report.</strong> {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Service */}
          <div className="form-group">
            <label htmlFor="serviceId" className="form-label">
              Campus service <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <select
              id="serviceId"
              name="serviceId"
              className={`form-control${errors.serviceId ? ' form-control--error' : ''}`}
              value={fields.serviceId}
              onChange={handleChange}
              ref={firstInputRef}
              aria-required="true"
              aria-describedby={errors.serviceId ? 'serviceId-error' : undefined}
            >
              <option value="">Select a service…</option>
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            {errors.serviceId && (
              <p id="serviceId-error" className="form-error" role="alert">{errors.serviceId}</p>
            )}
          </div>

          {/* Queue length */}
          <div className="form-group">
            <label htmlFor="queueLength" className="form-label">
              People waiting <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="queueLength"
              name="queueLength"
              type="number"
              inputMode="numeric"
              min="0"
              max="500"
              step="1"
              className={`form-control${errors.queueLength ? ' form-control--error' : ''}`}
              value={fields.queueLength}
              onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.queueLength ? 'queueLength-error' : 'queueLength-hint'}
            />
            <p id="queueLength-hint" className="form-hint">Whole number, 0–500</p>
            {errors.queueLength && (
              <p id="queueLength-error" className="form-error" role="alert">{errors.queueLength}</p>
            )}
          </div>

          {/* Estimated wait */}
          <div className="form-group">
            <label htmlFor="estimatedWaitMinutes" className="form-label">
              Estimated wait (minutes) <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="estimatedWaitMinutes"
              name="estimatedWaitMinutes"
              type="number"
              inputMode="numeric"
              min="0"
              max="360"
              step="1"
              className={`form-control${errors.estimatedWaitMinutes ? ' form-control--error' : ''}`}
              value={fields.estimatedWaitMinutes}
              onChange={handleChange}
              aria-required="true"
              aria-describedby={errors.estimatedWaitMinutes ? 'estimatedWaitMinutes-error' : 'estimatedWaitMinutes-hint'}
            />
            <p id="estimatedWaitMinutes-hint" className="form-hint">Whole number, 0–360</p>
            {errors.estimatedWaitMinutes && (
              <p id="estimatedWaitMinutes-error" className="form-error" role="alert">{errors.estimatedWaitMinutes}</p>
            )}
          </div>

          {/* Note */}
          <div className="form-group">
            <label htmlFor="note" className="form-label">
              Note <span className="form-label--optional">(optional)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={200}
              className={`form-control${errors.note ? ' form-control--error' : ''}`}
              value={fields.note}
              onChange={handleChange}
              aria-describedby={errors.note ? 'note-error' : 'note-hint'}
              placeholder="e.g. Line is moving steadily."
            />
            <p id="note-hint" className="form-hint">
              {noteCharsLeft} character{noteCharsLeft !== 1 ? 's' : ''} remaining
            </p>
            {errors.note && (
              <p id="note-error" className="form-error" role="alert">{errors.note}</p>
            )}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? 'Saving…' : 'Submit report'}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

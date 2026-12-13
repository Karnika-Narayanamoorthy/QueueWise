import React, { useState } from 'react';
import { formatDateTime, relativeTime } from '../utils/time.js';

const SERVICES = [
  { id: '',               label: 'All services' },
  { id: 'cafeteria',      label: 'Cafeteria' },
  { id: 'library',        label: 'Library Help Desk' },
  { id: 'student-office', label: 'Student Office' },
  { id: 'health-center',  label: 'Health Center' },
  { id: 'it-support',     label: 'IT Support' },
];

const SERVICE_LABELS = Object.fromEntries(
  SERVICES.filter((s) => s.id).map((s) => [s.id, s.label])
);

/**
 * ReportList
 *
 * Props:
 *   reports  — array of report documents from /api/reports
 *   loading  — bool
 *   error    — string | null
 *   onFilter(serviceId) — called when the user changes the service filter
 *   activeFilter        — currently active serviceId filter ('')
 *   isDemo   — bool: true when showing fallback demo data
 */
export default function ReportList({ reports, loading, error, onFilter, activeFilter, isDemo }) {
  return (
    <section className="report-list-section" aria-label="Recent queue reports">
      <div className="report-list-section__header">
        <h2 className="section-title">Recent reports</h2>

        <div className="report-list-section__controls">
          <label htmlFor="service-filter" className="sr-only">Filter by service</label>
          <select
            id="service-filter"
            className="form-control form-control--inline"
            value={activeFilter}
            onChange={(e) => onFilter(e.target.value)}
            aria-label="Filter reports by service"
          >
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {isDemo && (
        <div className="alert alert--demo" role="status">
          <strong>Demo data</strong> — the API is unavailable. These reports are illustrative only
          and are not stored in the database.
        </div>
      )}

      {error && !isDemo && (
        <div className="alert alert--error" role="alert">
          <strong>Could not load reports.</strong> {error}
        </div>
      )}

      {loading && (
        <p className="loading-text" aria-live="polite">Loading reports…</p>
      )}

      {!loading && !error && reports.length === 0 && (
        <div className="empty-state">
          {activeFilter
            ? `No reports yet for ${SERVICE_LABELS[activeFilter] ?? activeFilter}. Be the first to report!`
            : 'No reports yet. Be the first to report a queue!'}
        </div>
      )}

      {!loading && reports.length > 0 && (
        <div className="report-table-wrapper" role="region" aria-label="Reports table" tabIndex={0}>
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">People waiting</th>
                <th scope="col">Wait (min)</th>
                <th scope="col">Note</th>
                <th scope="col">Reported</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id}>
                  <td>{SERVICE_LABELS[r.serviceId] ?? r.serviceId}</td>
                  <td className="report-table__num">{r.queueLength}</td>
                  <td className="report-table__num">{r.estimatedWaitMinutes}</td>
                  <td className="report-table__note">{r.note || <span className="muted">—</span>}</td>
                  <td className="report-table__time">
                    <time dateTime={r.reportedAt} title={formatDateTime(r.reportedAt)}>
                      {relativeTime(r.reportedAt)}
                    </time>
                    <br />
                    <span className="muted report-table__abs-time">
                      {formatDateTime(r.reportedAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { fetchReports, deleteReport } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime, relativeTime } from '../utils/time.js';

const SERVICE_LABELS = {
  cafeteria:       'Cafeteria',
  library:         'Library Help Desk',
  'student-office':'Student Office',
  'health-center': 'Health Center',
  'it-support':    'IT Support',
};

export default function AdminPage() {
  const { token } = useAuth();

  const [reports,   setReports]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [deleting,  setDeleting]  = useState(null);   // id of report being deleted
  const [successMsg,setSuccessMsg]= useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchReports({ limit: 100 });
      setReports(data.reports);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  async function handleDelete(id) {
    if (!window.confirm('Delete this report? This cannot be undone.')) return;
    setDeleting(id);
    setSuccessMsg('');
    setError('');
    try {
      await deleteReport(id, token);
      setReports((prev) => prev.filter((r) => r._id !== id));
      setSuccessMsg('Report deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="admin-page">
      <div className="container">
        <header className="admin-page__header">
          <h1 className="admin-page__title">Admin — All Reports</h1>
          <p className="admin-page__count">
            {!loading && `${reports.length} report${reports.length !== 1 ? 's' : ''} total`}
          </p>
        </header>

        {successMsg && (
          <div className="alert alert--success" role="status" aria-live="polite">
            {successMsg}
          </div>
        )}
        {error && (
          <div className="alert alert--error" role="alert">
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && <p className="loading-text">Loading reports…</p>}

        {!loading && reports.length === 0 && !error && (
          <div className="empty-state">No reports in the database yet.</div>
        )}

        {!loading && reports.length > 0 && (
          <div className="report-table-wrapper" role="region" aria-label="All reports" tabIndex={0}>
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">People</th>
                  <th scope="col">Wait (min)</th>
                  <th scope="col">Note</th>
                  <th scope="col">Reported</th>
                  <th scope="col">Actions</th>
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
                      <span className="muted report-table__abs-time">{formatDateTime(r.reportedAt)}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleDelete(r._id)}
                        disabled={deleting === r._id}
                        aria-label={`Delete report from ${SERVICE_LABELS[r.serviceId] ?? r.serviceId}`}
                      >
                        {deleting === r._id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

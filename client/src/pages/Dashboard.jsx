import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchServicesSummary, fetchReports } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ServiceCard   from '../components/ServiceCard.jsx';
import ReportList    from '../components/ReportList.jsx';
import ReportForm    from '../components/ReportForm.jsx';
import SuccessBanner from '../components/SuccessBanner.jsx';

// ── Demo / fallback data ──────────────────────────────────────────────────────
// Shown ONLY when the API is unreachable. Clearly flagged as demo.

const DEMO_SERVICES = [
  {
    serviceId: 'cafeteria',
    label: 'Cafeteria',
    hasData: true,
    isStale: false,
    trend: 'Not enough recent reports',
    latest: { queueLength: 8, estimatedWaitMinutes: 10, note: 'Demo data only', reportedAt: new Date().toISOString() },
  },
  {
    serviceId: 'library',
    label: 'Library Help Desk',
    hasData: false,
    isStale: false,
    trend: 'Not enough recent reports',
    latest: null,
  },
  {
    serviceId: 'student-office',
    label: 'Student Office',
    hasData: false,
    isStale: false,
    trend: 'Not enough recent reports',
    latest: null,
  },
  {
    serviceId: 'health-center',
    label: 'Health Center',
    hasData: false,
    isStale: false,
    trend: 'Not enough recent reports',
    latest: null,
  },
  {
    serviceId: 'it-support',
    label: 'IT Support',
    hasData: false,
    isStale: false,
    trend: 'Not enough recent reports',
    latest: null,
  },
];

const DEMO_REPORTS = [
  {
    _id: 'demo-1',
    serviceId: 'cafeteria',
    queueLength: 8,
    estimatedWaitMinutes: 10,
    note: 'Demo data — API unavailable',
    reportedAt: new Date().toISOString(),
  },
];

// ── Dashboard ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();
  // Service summary state
  const [services, setServices]           = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');
  const [isDemo, setIsDemo]               = useState(false);

  // Reports list state
  const [reports, setReports]             = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError]   = useState('');
  const [activeFilter, setActiveFilter]   = useState('');

  // Form state
  const [showForm, setShowForm]           = useState(false);
  const [formServiceId, setFormServiceId] = useState('');

  // Success banner
  const [successMsg, setSuccessMsg]       = useState('');

  // ── Data loaders ────────────────────────────────────────────────────────────

  const loadSummary = useCallback(async () => {
    setServicesLoading(true);
    setServicesError('');
    try {
      const data = await fetchServicesSummary();
      setServices(data.services);
      setIsDemo(false);
    } catch (err) {
      setServicesError(err.message);
      // Fall back to demo data so the page is not blank
      setServices(DEMO_SERVICES);
      setIsDemo(true);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const loadReports = useCallback(async (serviceId = '') => {
    setReportsLoading(true);
    setReportsError('');
    try {
      const data = await fetchReports({ serviceId, limit: 50 });
      setReports(data.reports);
    } catch (err) {
      setReportsError(err.message);
      if (isDemo) setReports(DEMO_REPORTS);
    } finally {
      setReportsLoading(false);
    }
  }, [isDemo]);

  // Load on mount
  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadReports(activeFilter);
  }, [loadReports, activeFilter]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  function openForm(serviceId = '') {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setFormServiceId(serviceId);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setFormServiceId('');
  }

  function handleSuccess(savedReport) {
    closeForm();
    setSuccessMsg(`Report saved for ${savedReport.serviceId}. Thank you!`);
    // Refresh both panels so the new report appears immediately
    loadSummary();
    loadReports(activeFilter);
  }

  function handleFilter(serviceId) {
    setActiveFilter(serviceId);
    // loadReports is triggered by the useEffect that watches activeFilter
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Report form modal ── */}
      {showForm && (
        <ReportForm
          initialServiceId={formServiceId}
          onSuccess={handleSuccess}
          onCancel={closeForm}
          token={token}
        />
      )}

      <div className="dashboard">
        {/* ── Success banner ── */}
        {successMsg && (
          <SuccessBanner
            message={successMsg}
            onDismiss={() => setSuccessMsg('')}
          />
        )}

        {/* ── Hero header ── */}
        <header className="dashboard__hero">
          <div className="container">
            <h1 className="dashboard__title">QueueWise</h1>
            <p className="dashboard__subtitle">
              Check live queue lengths and wait times at campus services before you go.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => openForm('')}
              aria-label="Open form to report a queue"
            >
              {isAuthenticated ? 'Report a queue' : 'Sign in to report'}
            </button>
          </div>
        </header>

        <main className="container dashboard__main">

          {/* ── API / demo notice ── */}
          {isDemo && (
            <div className="alert alert--demo" role="status">
              <strong>Offline mode</strong> — the QueueWise server is not reachable.
              Showing illustrative demo data. Reports cannot be saved right now.
            </div>
          )}

          {servicesError && !isDemo && (
            <div className="alert alert--error" role="alert">
              <strong>Could not load service data.</strong> {servicesError}
            </div>
          )}

          {/* ── Service cards ── */}
          <section aria-label="Campus service queue status" className="services-section">
            <h2 className="section-title">Current queues</h2>

            {servicesLoading ? (
              <p className="loading-text" aria-live="polite">Loading service status…</p>
            ) : (
              <div className="service-grid">
                {services.map((service) => (
                  <ServiceCard
                    key={service.serviceId}
                    service={service}
                    onReport={openForm}
                  />
                ))}
              </div>
            )}
          </section>

          {/* ── Recent reports ── */}
          <ReportList
            reports={reports}
            loading={reportsLoading}
            error={reportsError}
            onFilter={handleFilter}
            activeFilter={activeFilter}
            isDemo={isDemo}
          />
        </main>
      </div>
    </>
  );
}

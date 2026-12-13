import React from 'react';
import { formatDateTime, relativeTime } from '../utils/time.js';

/**
 * Map trend strings to a symbol + accessible description so we never
 * rely on colour alone to communicate state.
 */
const TREND_META = {
  'Getting busier':             { symbol: '▲', className: 'trend--busier',  ariaLabel: 'Trend: Getting busier' },
  'Getting quieter':            { symbol: '▼', className: 'trend--quieter', ariaLabel: 'Trend: Getting quieter' },
  'About the same':             { symbol: '►', className: 'trend--same',    ariaLabel: 'Trend: About the same' },
  'Not enough recent reports':  { symbol: '–', className: 'trend--unknown', ariaLabel: 'Trend: Not enough recent reports' },
};

/**
 * ServiceCard
 *
 * Props:
 *   service  — object from /api/services/summary
 *   onReport — callback to open the report form pre-filled with this service
 */
export default function ServiceCard({ service, onReport }) {
  const { label, latest, trend, isStale, hasData } = service;
  const trendMeta = TREND_META[trend] ?? TREND_META['Not enough recent reports'];

  return (
    <article className={`service-card${isStale ? ' service-card--stale' : ''}`}
             aria-label={`${label} queue status`}>
      <header className="service-card__header">
        <h2 className="service-card__title">{label}</h2>
        {isStale && (
          <span className="badge badge--stale" role="status" aria-live="polite">
            Stale data
          </span>
        )}
      </header>

      {hasData ? (
        <div className="service-card__body">
          <div className="service-card__stat">
            <span className="stat-value" aria-label={`${latest.queueLength} people waiting`}>
              {latest.queueLength}
            </span>
            <span className="stat-label">people waiting</span>
          </div>

          <div className="service-card__stat">
            <span className="stat-value" aria-label={`${latest.estimatedWaitMinutes} minute wait`}>
              {latest.estimatedWaitMinutes}
            </span>
            <span className="stat-label">min wait</span>
          </div>

          <div className={`trend-badge ${trendMeta.className}`}
               aria-label={trendMeta.ariaLabel}
               role="status">
            <span aria-hidden="true">{trendMeta.symbol}</span>
            {' '}{trend}
          </div>

          <p className="service-card__time">
            Reported{' '}
            <time dateTime={latest.reportedAt}
                  title={formatDateTime(latest.reportedAt)}>
              {relativeTime(latest.reportedAt)}
            </time>
          </p>

          {latest.note && (
            <p className="service-card__note">"{latest.note}"</p>
          )}
        </div>
      ) : (
        <div className="service-card__empty">
          <p>No reports yet for this service.</p>
        </div>
      )}

      <footer className="service-card__footer">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => onReport(service.serviceId)}
          aria-label={`Report queue for ${label}`}
        >
          Report queue
        </button>
      </footer>
    </article>
  );
}

import React, { useEffect } from 'react';

/**
 * SuccessBanner
 * Auto-dismisses after `autoDismissMs` milliseconds (default 5 s).
 *
 * Props:
 *   message        — string
 *   onDismiss()    — called when the banner closes
 *   autoDismissMs  — number (default 5000)
 */
export default function SuccessBanner({ message, onDismiss, autoDismissMs = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timer);
  }, [onDismiss, autoDismissMs]);

  return (
    <div className="alert alert--success" role="status" aria-live="polite">
      <span>{message}</span>
      <button
        type="button"
        className="alert__dismiss"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

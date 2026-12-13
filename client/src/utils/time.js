/**
 * Format a date as a locale time string, e.g. "2:34 PM"
 */
export function formatTime(date) {
  return new Date(date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format a date as a full locale string, e.g. "14 Jun 2025, 2:34 PM"
 */
export function formatDateTime(date) {
  return new Date(date).toLocaleString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Return a human-readable relative time string, e.g. "3 minutes ago", "just now".
 * Falls back to formatDateTime when the gap is > 24 hours.
 */
export function relativeTime(date) {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr  = Math.floor(diffMin / 60);

  if (diffSec < 60)  return 'just now';
  if (diffMin < 60)  return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHr  < 24)  return `${diffHr} hour${diffHr !== 1 ? 's' : ''} ago`;
  return formatDateTime(date);
}

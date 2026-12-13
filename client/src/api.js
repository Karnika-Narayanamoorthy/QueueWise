/**
 * api.js — single module for all server communication.
 *
 * Rules:
 *  - All fetch details live here; components import named functions only.
 *  - The Vite proxy forwards /api/* to http://localhost:5000 in development.
 *  - Pass a JWT token string to protected calls; the helper injects the
 *    Authorization: Bearer header automatically.
 *  - Non-2xx responses throw an Error with a user-readable message.
 */

const BASE = import.meta.env.VITE_API_BASE ?? '';

/**
 * Core fetch wrapper.
 * @param {string} path       - e.g. '/api/reports'
 * @param {object} options    - standard fetch options
 * @param {string} [token]    - JWT; adds Authorization header when provided
 */
async function request(path, options = {}, token = null) {
  const url = `${BASE}${path}`;

  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error(`Server returned an unexpected response (${response.status}).`);
  }

  if (!response.ok) {
    const msg =
      (body?.details?.length ? body.details.join('. ') : null) ||
      body?.error ||
      `Request failed with status ${response.status}.`;
    throw new Error(msg);
  }

  return body;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Returns { token, user }
 */
export async function registerUser({ name, email, password }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

/**
 * POST /api/auth/login
 * Returns { token, user }
 */
export async function loginUser({ email, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * GET /api/auth/me  (protected)
 * Returns { user }
 */
export async function fetchMe(token) {
  return request('/api/auth/me', {}, token);
}

// ── Queue reports ─────────────────────────────────────────────────────────────

/**
 * GET /api/health
 */
export async function fetchHealth() {
  return request('/api/health');
}

/**
 * GET /api/services/summary
 */
export async function fetchServicesSummary() {
  return request('/api/services/summary');
}

/**
 * GET /api/reports?serviceId=&limit=
 */
export async function fetchReports({ serviceId = '', limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (serviceId) params.set('serviceId', serviceId);
  if (limit)     params.set('limit', String(limit));
  const qs = params.toString();
  return request(`/api/reports${qs ? `?${qs}` : ''}`);
}

/**
 * POST /api/reports  (protected — requires token)
 * Returns { report }
 */
export async function createReport({ serviceId, queueLength, estimatedWaitMinutes, note }, token) {
  return request(
    '/api/reports',
    { method: 'POST', body: JSON.stringify({ serviceId, queueLength, estimatedWaitMinutes, note }) },
    token
  );
}

/**
 * DELETE /api/reports/:id  (admin only — requires token)
 * Returns { message, id }
 */
export async function deleteReport(id, token) {
  return request(`/api/reports/${id}`, { method: 'DELETE' }, token);
}

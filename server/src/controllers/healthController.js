const mongoose = require('mongoose');

/**
 * GET /api/health
 * Always responds — even when MongoDB is down — and reports DB state honestly.
 */
async function getHealth(req, res) {
  const dbState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const stateLabels = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const dbStatus = stateLabels[dbState] ?? 'unknown';
  const dbOk = dbState === 1;

  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      ok: dbOk,
    },
  });
}

module.exports = { getHealth };

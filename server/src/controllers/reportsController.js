const { QueueReport, SERVICE_IDS } = require('../models/QueueReport');

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

/**
 * DELETE /api/reports/:id  (admin only)
 * Hard-deletes a single report document.
 */
async function deleteReport(req, res) {
  try {
    const report = await QueueReport.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found.' });
    return res.json({ message: 'Report deleted.', id: req.params.id });
  } catch (err) {
    // Invalid ObjectId format
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid report ID.' });
    console.error('[reportsController] deleteReport error:', err);
    return res.status(503).json({ error: 'Database unavailable. Could not delete report.' });
  }
}

/**
 * GET /api/reports?serviceId=<id>&limit=<n>
 * Returns recent reports, optionally filtered by service, newest first.
 */
async function getReports(req, res) {
  try {
    const { serviceId } = req.query;
    const rawLimit = parseInt(req.query.limit, 10);
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0
        ? Math.min(rawLimit, MAX_LIMIT)
        : DEFAULT_LIMIT;

    // Validate serviceId if provided
    if (serviceId && !SERVICE_IDS.includes(serviceId)) {
      return res.status(400).json({
        error: `Invalid serviceId. Must be one of: ${SERVICE_IDS.join(', ')}`,
      });
    }

    const filter = serviceId ? { serviceId } : {};

    const reports = await QueueReport.find(filter)
      .sort({ reportedAt: -1 })
      .limit(limit)
      .lean();

    return res.json({ reports, count: reports.length });
  } catch (err) {
    console.error('[reportsController] getReports error:', err);
    return res.status(503).json({
      error: 'Database unavailable. Unable to retrieve reports.',
    });
  }
}

/**
 * POST /api/reports
 * Validates input, sets server-generated reportedAt, saves, and returns the document.
 *
 * Expected body:
 *   { serviceId, queueLength, estimatedWaitMinutes, note? }
 */
async function createReport(req, res) {
  const { serviceId, queueLength, estimatedWaitMinutes, note } = req.body ?? {};

  // --- Express-level validation (before Mongoose) ---
  const errors = [];

  if (!serviceId) {
    errors.push('serviceId is required');
  } else if (!SERVICE_IDS.includes(serviceId)) {
    errors.push(`serviceId must be one of: ${SERVICE_IDS.join(', ')}`);
  }

  // Check queueLength
  if (queueLength === undefined || queueLength === null || queueLength === '') {
    errors.push('queueLength is required');
  } else {
    const ql = Number(queueLength);
    if (!Number.isFinite(ql)) {
      errors.push('queueLength must be a number');
    } else if (!Number.isInteger(ql)) {
      errors.push('queueLength must be a whole number');
    } else if (ql < 0 || ql > 500) {
      errors.push('queueLength must be between 0 and 500');
    }
  }

  // Check estimatedWaitMinutes
  if (
    estimatedWaitMinutes === undefined ||
    estimatedWaitMinutes === null ||
    estimatedWaitMinutes === ''
  ) {
    errors.push('estimatedWaitMinutes is required');
  } else {
    const ew = Number(estimatedWaitMinutes);
    if (!Number.isFinite(ew)) {
      errors.push('estimatedWaitMinutes must be a number');
    } else if (!Number.isInteger(ew)) {
      errors.push('estimatedWaitMinutes must be a whole number');
    } else if (ew < 0 || ew > 360) {
      errors.push('estimatedWaitMinutes must be between 0 and 360');
    }
  }

  // Check note length
  if (note !== undefined && note !== null) {
    if (typeof note !== 'string') {
      errors.push('note must be a string');
    } else if (note.trim().length > 200) {
      errors.push('note must be 200 characters or fewer');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  try {
    const report = new QueueReport({
      serviceId,
      queueLength: Number(queueLength),
      estimatedWaitMinutes: Number(estimatedWaitMinutes),
      note: note ? note.trim() : '',
      // reportedAt is set by the server via the schema default — not from client
      reportedAt: new Date(),
    });

    const saved = await report.save();

    return res.status(201).json({ report: saved });
  } catch (err) {
    // Mongoose validation errors (second layer of defence)
    if (err.name === 'ValidationError') {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: 'Validation failed', details });
    }

    console.error('[reportsController] createReport error:', err);
    return res.status(503).json({
      error: 'Database unavailable. The report could not be saved.',
    });
  }
}

module.exports = { getReports, createReport, deleteReport };

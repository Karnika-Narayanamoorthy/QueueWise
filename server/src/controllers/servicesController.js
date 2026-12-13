const { QueueReport, SUPPORTED_SERVICES } = require('../models/QueueReport');

const STALE_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 hours
const TREND_WINDOW = 5; // reports used for trend calculation

/**
 * Compute a trend label by comparing the most recent report against
 * the average queue length of the previous reports in the window.
 *
 * Returns one of:
 *   'Getting busier' | 'Getting quieter' | 'About the same' | 'Not enough recent reports'
 */
function computeTrend(recentReports) {
  if (!recentReports || recentReports.length < 2) {
    return 'Not enough recent reports';
  }

  const [latest, ...previous] = recentReports;
  const prevAvg =
    previous.reduce((sum, r) => sum + r.queueLength, 0) / previous.length;

  const delta = latest.queueLength - prevAvg;

  if (delta > 2) return 'Getting busier';
  if (delta < -2) return 'Getting quieter';
  return 'About the same';
}

/**
 * GET /api/services/summary
 * Returns one summary object per supported service with:
 *   - latest report details
 *   - trend label
 *   - stale flag
 */
async function getServicesSummary(req, res) {
  try {
    // For each service, fetch the TREND_WINDOW most recent reports in one pass
    const summaries = await Promise.all(
      SUPPORTED_SERVICES.map(async ({ id, label }) => {
        const recent = await QueueReport.find({ serviceId: id })
          .sort({ reportedAt: -1 })
          .limit(TREND_WINDOW)
          .lean();

        const latest = recent[0] ?? null;
        const trend = computeTrend(recent);

        const isStale = latest
          ? Date.now() - new Date(latest.reportedAt).getTime() >
            STALE_THRESHOLD_MS
          : false;

        return {
          serviceId: id,
          label,
          latest: latest
            ? {
                queueLength: latest.queueLength,
                estimatedWaitMinutes: latest.estimatedWaitMinutes,
                note: latest.note,
                reportedAt: latest.reportedAt,
              }
            : null,
          trend,
          isStale,
          hasData: !!latest,
        };
      })
    );

    return res.json({ services: summaries });
  } catch (err) {
    console.error('[servicesController] getServicesSummary error:', err);
    return res.status(503).json({
      error: 'Database unavailable. Unable to retrieve service summaries.',
    });
  }
}

module.exports = { getServicesSummary };

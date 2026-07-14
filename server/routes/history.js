const { Router } = require('express');
const { queries } = require('../db');

const router = Router();

/** Time range presets in seconds */
const TIME_RANGES = {
  '1h': 3600,
  '6h': 21600,
  '24h': 86400,
  '7d': 604800,
  '30d': 2592000,
};

/**
 * GET /api/history/:itemId?range=24h
 * Returns price history for a specific item within a time range.
 */
router.get('/:itemId', (req, res, next) => {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    if (isNaN(itemId)) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }

    const rangeName = req.query.range || '24h';
    const rangeSeconds = TIME_RANGES[rangeName];
    if (!rangeSeconds) {
      return res.status(400).json({
        error: `Invalid range. Valid ranges: ${Object.keys(TIME_RANGES).join(', ')}`,
      });
    }

    const sinceTimestamp = Math.floor(Date.now() / 1000) - rangeSeconds;
    const rows = queries.getPriceHistory(itemId, sinceTimestamp);
    const stats = computeStats(rows);

    res.json({
      itemId,
      range: rangeName,
      history: rows.map((r) => ({
        minBuyout: r.min_buyout,
        avgBuyout: r.avg_buyout,
        quantity: r.quantity,
        recordedAt: r.recorded_at,
      })),
      stats,
      availableRanges: Object.keys(TIME_RANGES),
    });
  } catch (err) {
    next(err);
  }
});

function computeStats(rows) {
  if (rows.length === 0) {
    return { min: 0, max: 0, avg: 0, median: 0, trend: 0, dataPoints: 0 };
  }

  const prices = rows.map((r) => r.min_buyout).filter((p) => p > 0);
  if (prices.length === 0) {
    return { min: 0, max: 0, avg: 0, median: 0, trend: 0, dataPoints: rows.length };
  }

  const sorted = [...prices].sort((a, b) => a - b);
  const sum = prices.reduce((acc, p) => acc + p, 0);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];

  const first = prices[0];
  const last = prices[prices.length - 1];
  const trend = first > 0 ? Math.round((last - first) * 100 / first) : 0;

  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    avg: Math.round(sum / prices.length),
    median,
    trend,
    dataPoints: rows.length,
  };
}

module.exports = router;

const { Router } = require('express');
const { getGoldPrices } = require('../api/albion');

const router = Router();

/**
 * GET /api/gold/prices
 * Get historical gold prices.
 */
router.get('/prices', async (req, res, next) => {
  try {
    const count = parseInt(req.query.count, 10) || 30; // Max 99 by default via API limit usually
    
    // AODP gold endpoint doesn't always take count well, but we can pass params if needed.
    // For simplicity, we just fetch what it gives.
    const data = await getGoldPrices();
    
    // Sort oldest to newest
    const sorted = data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    res.json({ prices: sorted });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/gold/latest
 * Get just the latest exchange rate.
 */
router.get('/latest', async (req, res, next) => {
  try {
    const data = await getGoldPrices({ count: 1 });
    if (data && data.length > 0) {
      // API sometimes returns multiple, sort descending by date and take first
      const sorted = data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      res.json({ price: sorted[0].price, timestamp: sorted[0].timestamp });
    } else {
      res.json({ price: 0, timestamp: null });
    }
  } catch (err) {
    next(err);
  }
});

module.exports = router;

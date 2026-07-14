const { Router } = require('express');
const { getPrices } = require('../api/albion');
const { pool } = require('../db');

const router = Router();

/**
 * GET /api/transport/routes
 * Finds the best transport routes between two cities.
 */
router.get('/routes', async (req, res, next) => {
  try {
    const fromCity = req.query.from;
    const toCity = req.query.to;
    const category = req.query.category || '';
    const taxRate = parseFloat(req.query.taxRate) || 0.065;

    if (!fromCity || !toCity) {
      return res.status(400).json({ error: 'from and to cities are required' });
    }

    // Build item query based on category filter
    let sql = `SELECT id, name, tier, category FROM items WHERE tier >= 3`;
    const params = [];

    if (category) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }

    sql += ` ORDER BY tier DESC LIMIT 150`;

    const dbRes = await pool.query(sql, params);
    const itemsData = dbRes.rows;

    if (itemsData.length === 0) {
      return res.json({ routes: [] });
    }

    const itemIds = itemsData.map(i => i.id);
    const idsString = itemIds.join(',');

    // Fetch prices for both cities
    const prices = await getPrices(idsString, { locations: `${fromCity},${toCity}` });

    // Build price map
    const priceMap = {};
    for (const p of prices) {
      if (!priceMap[p.item_id]) {
        priceMap[p.item_id] = { fromPrice: 0, toPrice: 0, fromDate: '', toDate: '' };
      }

      if (p.city === fromCity && p.sell_price_min > 0 && p.quality === 1) {
        priceMap[p.item_id].fromPrice = p.sell_price_min;
        priceMap[p.item_id].fromDate = p.sell_price_min_date;
      }

      if (p.city === toCity && p.sell_price_min > 0 && p.quality === 1) {
        priceMap[p.item_id].toPrice = p.sell_price_min;
        priceMap[p.item_id].toDate = p.sell_price_min_date;
      }
    }

    const routes = [];

    for (const [id, data] of Object.entries(priceMap)) {
      if (data.fromPrice > 0 && data.toPrice > 0) {
        const grossProfit = data.toPrice - data.fromPrice;
        const tax = data.toPrice * taxRate;
        const netProfit = grossProfit - tax;
        const roi = (netProfit / data.fromPrice) * 100;

        if (netProfit > 0) {
          const itemDef = itemsData.find(i => i.id === id);
          routes.push({
            item_id: id,
            item_name: itemDef ? itemDef.name : id,
            category: itemDef ? itemDef.category : 'Unknown',
            tier: itemDef ? itemDef.tier : 0,
            buy_price: data.fromPrice,
            sell_price: data.toPrice,
            tax: Math.round(tax),
            net_profit: Math.round(netProfit),
            roi: roi.toFixed(2),
            buy_date: data.fromDate,
            sell_date: data.toDate
          });
        }
      }
    }

    routes.sort((a, b) => b.net_profit - a.net_profit);

    res.json({ routes: routes.slice(0, 50) });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/transport/categories
 * Returns available item categories from the DB for filtering.
 */
router.get('/categories', async (req, res, next) => {
  try {
    const dbRes = await pool.query('SELECT DISTINCT category FROM items ORDER BY category');
    res.json({ categories: dbRes.rows.map(r => r.category) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

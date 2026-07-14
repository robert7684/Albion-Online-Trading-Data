const { Router } = require('express');
const { getPrices } = require('../api/albion');
const { pool } = require('../db');

const router = Router();

/**
 * GET /api/blackmarket/find
 * Finds arbitrage opportunities where you buy from a Royal City and sell to the Black Market.
 */
router.get('/find', async (req, res, next) => {
  try {
    const buyCity = req.query.buyCity; // Royal City
    const taxRate = parseFloat(req.query.taxRate) || 0.065; // Default 6.5%
    
    if (!buyCity) {
      return res.status(400).json({ error: 'buyCity is required' });
    }

    // Black Market only buys gear (Armor, Weapons, Accessories). 
    // We only take T4+ gear for better arbitrage.
    const dbRes = await pool.query(`
      SELECT id, name, tier FROM items 
      WHERE category IN ('Armor', 'Weapons', 'Accessories')
      AND tier >= 4
      ORDER BY tier DESC
      LIMIT 100
    `);
    
    const itemsData = dbRes.rows;
    if (itemsData.length === 0) {
      return res.json({ opportunities: [] });
    }
    
    const itemIds = itemsData.map(i => i.id);
    const idsString = itemIds.join(',');

    // Fetch prices for the Royal City and Black Market
    const prices = await getPrices(idsString, { locations: `${buyCity},Black Market` });
    
    // Group prices by item
    const priceMap = {};
    for (const p of prices) {
      if (!priceMap[p.item_id]) {
        priceMap[p.item_id] = { royalPrice: 0, bmPrice: 0, royalDate: '', bmDate: '' };
      }
      
      // We buy at the lowest sell order in the Royal City
      if (p.city === buyCity && p.sell_price_min > 0) {
        if (p.quality === 1) { // Assuming Quality 1 (Normal) for simplicity
          priceMap[p.item_id].royalPrice = p.sell_price_min;
          priceMap[p.item_id].royalDate = p.sell_price_min_date;
        }
      }
      
      // We sell to the highest buy order in the Black Market
      if (p.city === 'Black Market' && p.buy_price_max > 0) {
        if (p.quality === 1) {
          priceMap[p.item_id].bmPrice = p.buy_price_max;
          priceMap[p.item_id].bmDate = p.buy_price_max_date;
        }
      }
    }

    const opportunities = [];
    
    for (const [id, data] of Object.entries(priceMap)) {
      if (data.royalPrice > 0 && data.bmPrice > 0) {
        const grossProfit = data.bmPrice - data.royalPrice;
        const tax = data.bmPrice * taxRate;
        const netProfit = grossProfit - tax;
        const roi = (netProfit / data.royalPrice) * 100;
        
        // Filter out bad trades, require at least some profit
        if (netProfit > 100) {
          const itemDef = itemsData.find(i => i.id === id);
          opportunities.push({
            item_id: id,
            item_name: itemDef ? itemDef.name : id,
            tier: itemDef ? itemDef.tier : 0,
            buy_price: data.royalPrice,
            sell_price: data.bmPrice,
            tax: Math.round(tax),
            net_profit: Math.round(netProfit),
            roi: roi.toFixed(2),
            buy_date: data.royalDate,
            sell_date: data.bmDate
          });
        }
      }
    }
    
    // Sort by highest net profit
    opportunities.sort((a, b) => b.net_profit - a.net_profit);

    res.json({ opportunities });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

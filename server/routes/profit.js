const { Router } = require('express');
const { getPrices } = require('../api/albion');
const { pool } = require('../db');

const router = Router();

/**
 * GET /api/profit/find
 * Finds arbitrage opportunities across cities.
 */
router.get('/find', async (req, res, next) => {
  try {
    const buyCity = req.query.buyCity;
    const sellCity = req.query.sellCity;
    const taxRate = parseFloat(req.query.taxRate) || 0.065; // Default 6.5% (Premium + setup)
    
    if (!buyCity || !sellCity) {
      return res.status(400).json({ error: 'buyCity and sellCity are required' });
    }

    // For profit finding, we fetch top 100 T4+ popular items from Postgres to avoid fetching ALL items
    // which would hit API limits.
    const dbRes = await pool.query(`
      SELECT id, name, tier FROM items 
      WHERE category IN ('Armor', 'Weapons', 'Accessories', 'Mounts')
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

    const prices = await getPrices(idsString, { locations: `${buyCity},${sellCity}` });
    
    // Group prices by item
    const priceMap = {};
    for (const p of prices) {
      if (!priceMap[p.item_id]) {
        priceMap[p.item_id] = { buyCityPrice: 0, sellCityPrice: 0, buyCityDate: '', sellCityDate: '' };
      }
      
      // We want to buy at the lowest sell order in buyCity
      if (p.city === buyCity && p.sell_price_min > 0) {
        // If multiple qualities, we take the cheapest for simplicity, or just Q1
        if (p.quality === 1) {
          priceMap[p.item_id].buyCityPrice = p.sell_price_min;
          priceMap[p.item_id].buyCityDate = p.sell_price_min_date;
        }
      }
      
      // We want to sell at the lowest sell order in sellCity (undercutting)
      // Or we can sell to highest buy order. Let's use sell order for max profit.
      if (p.city === sellCity && p.sell_price_min > 0) {
        if (p.quality === 1) {
          priceMap[p.item_id].sellCityPrice = p.sell_price_min;
          priceMap[p.item_id].sellCityDate = p.sell_price_min_date;
        }
      }
    }

    const opportunities = [];
    
    for (const [id, data] of Object.entries(priceMap)) {
      if (data.buyCityPrice > 0 && data.sellCityPrice > 0) {
        const grossProfit = data.sellCityPrice - data.buyCityPrice;
        const tax = data.sellCityPrice * taxRate;
        const netProfit = grossProfit - tax;
        const roi = (netProfit / data.buyCityPrice) * 100;
        
        if (netProfit > 0) {
          const itemDef = itemsData.find(i => i.id === id);
          opportunities.push({
            item_id: id,
            item_name: itemDef ? itemDef.name : id,
            tier: itemDef ? itemDef.tier : 0,
            buy_price: data.buyCityPrice,
            sell_price: data.sellCityPrice,
            tax: Math.round(tax),
            net_profit: Math.round(netProfit),
            roi: roi.toFixed(2),
            buy_date: data.buyCityDate,
            sell_date: data.sellCityDate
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

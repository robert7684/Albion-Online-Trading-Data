const { Router } = require('express');
const { getPrices, getHistory } = require('../api/albion');
const { pool } = require('../db');
const config = require('../config');

const router = Router();

/**
 * GET /api/market/search
 */
router.get('/search', async (req, res, next) => {
  try {
    const query = (req.query.q || '').trim();
    const tier = req.query.tier || '';
    
    let sql = 'SELECT * FROM items WHERE 1=1';
    const params = [];
    
    if (query) {
      params.push(`%${query}%`);
      sql += ` AND (name ILIKE $${params.length} OR id ILIKE $${params.length})`;
    }
    
    if (tier) {
      params.push(parseInt(tier, 10));
      sql += ` AND tier = $${params.length}`;
    }
    
    sql += ' ORDER BY tier DESC, name ASC LIMIT 50';
    
    const dbRes = await pool.query(sql, params);
    res.json({ items: dbRes.rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/prices/:itemIds
 */
router.get('/prices/:itemIds', async (req, res, next) => {
  try {
    const itemIds = req.params.itemIds;
    // Add enchantment @x if specified in query
    const enchantment = req.query.enchantment ? `@${req.query.enchantment}` : '';
    const fullIds = itemIds.split(',').map(id => `${id}${enchantment}`).join(',');

    const locations = req.query.locations || config.cities.join(',');
    const qualities = req.query.qualities || '1,2,3'; // 1=Normal, 2=Good, 3=Outstanding
    
    const prices = await getPrices(fullIds, { locations, qualities });
    
    // Enrich with our internal DB names
    const baseIds = [...new Set(prices.map(p => p.item_id.split('@')[0]))];
    let itemsData = [];
    
    if (baseIds.length > 0) {
      const placeholders = baseIds.map((_, i) => `$${i + 1}`).join(',');
      const dbRes = await pool.query(`SELECT id, name, tier FROM items WHERE id IN (${placeholders})`, baseIds);
      itemsData = dbRes.rows;
    }
    
    const enriched = prices.map(p => {
      const baseId = p.item_id.split('@')[0];
      const itemDef = itemsData.find(i => i.id === baseId);
      return {
        ...p,
        item_name: itemDef ? itemDef.name : p.item_id,
        tier: itemDef ? itemDef.tier : 0
      };
    });

    res.json({ prices: enriched });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/market/history/:itemId
 */
router.get('/history/:itemId', async (req, res, next) => {
  try {
    const itemId = req.params.itemId;
    const enchantment = req.query.enchantment ? `@${req.query.enchantment}` : '';
    const fullId = `${itemId}${enchantment}`;
    
    const locations = req.query.locations || config.cities.join(',');
    const timeScale = parseInt(req.query.timeScale, 10) || 24;

    const history = await getHistory(fullId, { locations, timeScale });
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const { Router } = require('express');
const { getPrices } = require('../api/albion');
const { REFINING_RECIPES, getRRR } = require('../data/refining');

const router = Router();

/**
 * GET /api/refining/calculate
 */
router.get('/calculate', async (req, res, next) => {
  try {
    const buyCity = req.query.buyCity; // Where to buy raw materials
    const refineCity = req.query.refineCity; // Where to refine (for RRR)
    const sellCity = req.query.sellCity; // Where to sell the refined good
    const taxRate = parseFloat(req.query.taxRate) || 0.065;

    if (!buyCity || !refineCity || !sellCity) {
      return res.status(400).json({ error: 'buyCity, refineCity, and sellCity are required' });
    }

    // Collect all unique item IDs needed (raw inputs + refined outputs)
    const itemIds = new Set();
    REFINING_RECIPES.forEach(r => {
      itemIds.add(r.id);
      r.inputs.forEach(i => itemIds.add(i.id));
    });
    
    // We also need T3 base materials to refine T4. (This logic requires all tiers in API)
    const idsString = Array.from(itemIds).join(',');
    
    // Fetch prices for buyCity and sellCity
    // (We assume you don't buy/sell in refineCity unless it's the same as buy/sell city)
    const locations = Array.from(new Set([buyCity, sellCity])).join(',');
    const prices = await getPrices(idsString, { locations });

    // Build price lookup: priceMap[city][itemId] = price
    const priceMap = {};
    for (const p of prices) {
      if (!priceMap[p.city]) priceMap[p.city] = {};
      
      // For buying raw materials, we use sell_price_min (we buy from sell orders)
      if (p.sell_price_min > 0) {
        priceMap[p.city][p.item_id + '_buy'] = p.sell_price_min;
      }
      
      // For selling refined goods, we use sell_price_min (we undercut sell orders)
      if (p.sell_price_min > 0) {
        priceMap[p.city][p.item_id + '_sell'] = p.sell_price_min;
      }
    }

    const opportunities = [];

    for (const recipe of REFINING_RECIPES) {
      const rrr = getRRR(refineCity, recipe.category);
      
      // Calculate total input cost
      let totalInputCost = 0;
      let missingPrices = false;
      
      const inputCosts = recipe.inputs.map(input => {
        const costPerUnit = priceMap[buyCity]?.[input.id + '_buy'] || 0;
        if (costPerUnit === 0) missingPrices = true;
        // Apply Resource Return Rate: Actual consumed quantity = Required Quantity * (1 - RRR)
        const effectiveQty = input.qty * (1 - rrr);
        const cost = costPerUnit * effectiveQty;
        return { id: input.id, unitCost: costPerUnit, effectiveQty, cost };
      });

      if (missingPrices) continue; // Skip if we don't have price data

      totalInputCost = inputCosts.reduce((sum, i) => sum + i.cost, 0);

      // Expected revenue
      const sellPrice = priceMap[sellCity]?.[recipe.id + '_sell'] || 0;
      if (sellPrice === 0) continue;

      const tax = sellPrice * taxRate;
      const netRevenue = sellPrice - tax;
      const profit = netRevenue - totalInputCost;
      const roi = (profit / totalInputCost) * 100;

      opportunities.push({
        item_id: recipe.id,
        item_name: recipe.name,
        category: recipe.category,
        rrr: Math.round(rrr * 100),
        total_cost: Math.round(totalInputCost),
        sell_price: sellPrice,
        tax: Math.round(tax),
        net_profit: Math.round(profit),
        roi: roi.toFixed(2),
        inputs: inputCosts
      });
    }

    opportunities.sort((a, b) => b.net_profit - a.net_profit);

    res.json({ opportunities });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

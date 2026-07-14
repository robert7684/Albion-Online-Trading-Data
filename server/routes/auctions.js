const { Router } = require('express');
const { queries } = require('../db');
const { getRealmAuctions, getCommodities } = require('../api/blizzard');

const router = Router();

/**
 * GET /api/auctions/:realmId
 * Returns auction data for a specific connected realm.
 * Also records price snapshots for tracked items.
 */
router.get('/:realmId', async (req, res, next) => {
  try {
    const realmId = parseInt(req.params.realmId, 10);
    if (isNaN(realmId)) {
      return res.status(400).json({ error: 'Invalid realm ID' });
    }

    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 50, 200);
    const sortBy = req.query.sortBy || 'buyout';
    const sortDir = req.query.sortDir === 'desc' ? 'desc' : 'asc';
    const search = req.query.search || '';

    const data = await getRealmAuctions(realmId);
    let auctions = data.auctions || [];

    // Enrich auction data with cached item names
    auctions = auctions.map((a) => {
      const cached = queries.getItem(a.item?.id);
      return {
        auctionId: a.id,
        itemId: a.item?.id,
        itemName: cached?.name || `Item #${a.item?.id}`,
        quality: cached?.quality || 'COMMON',
        iconUrl: cached?.icon_url || '',
        quantity: a.quantity || 1,
        buyout: a.buyout || 0,
        unitPrice: a.unit_price || a.buyout || 0,
        bid: a.bid || 0,
        timeLeft: a.time_left || 'UNKNOWN',
      };
    });

    // Filter by search term
    if (search) {
      const lowerSearch = search.toLowerCase();
      auctions = auctions.filter((a) =>
        a.itemName.toLowerCase().includes(lowerSearch)
      );
    }

    // Sort
    const sortFns = {
      buyout: (a, b) => a.buyout - b.buyout,
      unitPrice: (a, b) => a.unitPrice - b.unitPrice,
      quantity: (a, b) => a.quantity - b.quantity,
      name: (a, b) => a.itemName.localeCompare(b.itemName),
    };
    const sortFn = sortFns[sortBy] || sortFns.buyout;
    auctions.sort((a, b) => sortDir === 'asc' ? sortFn(a, b) : sortFn(b, a));

    // Aggregate prices per item for history snapshots
    const priceMap = new Map();
    for (const a of auctions) {
      if (!priceMap.has(a.itemId)) {
        priceMap.set(a.itemId, {
          itemId: a.itemId,
          realmId,
          minBuyout: a.unitPrice,
          avgBuyout: a.unitPrice,
          quantity: a.quantity,
          count: 1,
        });
      } else {
        const entry = priceMap.get(a.itemId);
        entry.minBuyout = Math.min(entry.minBuyout, a.unitPrice);
        entry.avgBuyout += a.unitPrice;
        entry.quantity += a.quantity;
        entry.count++;
      }
    }

    const snapshots = [];
    for (const entry of priceMap.values()) {
      snapshots.push({
        itemId: entry.itemId,
        realmId: entry.realmId,
        minBuyout: entry.minBuyout,
        avgBuyout: Math.round(entry.avgBuyout / entry.count),
        quantity: entry.quantity,
      });
    }

    try {
      queries.insertPricesBatch(snapshots);
    } catch {
      // Non-critical: log but don't fail the request
    }

    // Paginate
    const total = auctions.length;
    const start = (page - 1) * pageSize;
    const paged = auctions.slice(start, start + pageSize);

    res.json({
      auctions: paged,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auctions/commodities/list
 * Returns region-wide commodity listings.
 */
router.get('/commodities/list', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 50, 200);
    const search = req.query.search || '';

    const data = await getCommodities();
    let auctions = (data.auctions || []).map((a) => {
      const cached = queries.getItem(a.item?.id);
      return {
        auctionId: a.id,
        itemId: a.item?.id,
        itemName: cached?.name || `Item #${a.item?.id}`,
        quality: cached?.quality || 'COMMON',
        iconUrl: cached?.icon_url || '',
        quantity: a.quantity || 1,
        unitPrice: a.unit_price || 0,
        timeLeft: a.time_left || 'UNKNOWN',
      };
    });

    if (search) {
      const lowerSearch = search.toLowerCase();
      auctions = auctions.filter((a) =>
        a.itemName.toLowerCase().includes(lowerSearch)
      );
    }

    auctions.sort((a, b) => a.unitPrice - b.unitPrice);

    const total = auctions.length;
    const start = (page - 1) * pageSize;
    const paged = auctions.slice(start, start + pageSize);

    res.json({
      auctions: paged,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

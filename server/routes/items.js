const { Router } = require('express');
const { queries } = require('../db');
const { searchItems: blizzardSearch, getItemDetail, getItemMedia } = require('../api/blizzard');

const router = Router();

/**
 * GET /api/items/search?q=...&limit=50
 * Searches items by name. First checks local cache, then Blizzard API.
 */
router.get('/search', async (req, res, next) => {
  try {
    const query = (req.query.q || '').trim();
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    if (!query) {
      return res.status(400).json({ error: 'Search query (q) is required' });
    }

    // Check local cache first
    let results = queries.searchItems(query, limit);

    // If local results are thin, fetch from Blizzard
    if (results.length < 5) {
      try {
        const apiData = await blizzardSearch(query, { pageSize: limit });
        const apiResults = apiData.results || [];

        for (const r of apiResults) {
          const item = r.data || {};
          let iconUrl = '';

          if (item.media?.id) {
            try {
              const media = await getItemMedia(item.id);
              iconUrl = media.assets?.[0]?.value || '';
            } catch {
              // Icon fetch failed, non-critical
            }
          }

          queries.upsertItem({
            id: item.id,
            name: item.name?.en_US || item.name || `Item #${item.id}`,
            quality: item.quality?.type || 'COMMON',
            itemClass: item.item_class?.name?.en_US || '',
            itemSubclass: item.item_subclass?.name?.en_US || '',
            iconUrl,
            level: item.level || 0,
          });
        }

        // Re-query local cache with enriched data
        results = queries.searchItems(query, limit);
      } catch {
        // API search failed, return whatever local data we have
      }
    }

    res.json({
      items: results.map(normalizeItem),
      total: results.length,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/items/:id
 * Returns full detail for a single item.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const itemId = parseInt(req.params.id, 10);
    if (isNaN(itemId)) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }

    let item = queries.getItem(itemId);

    if (!item) {
      const detail = await getItemDetail(itemId);
      let iconUrl = '';

      try {
        const media = await getItemMedia(itemId);
        iconUrl = media.assets?.[0]?.value || '';
      } catch {
        // Non-critical
      }

      queries.upsertItem({
        id: detail.id,
        name: detail.name?.en_US || detail.name || `Item #${detail.id}`,
        quality: detail.quality?.type || 'COMMON',
        itemClass: detail.item_class?.name?.en_US || '',
        itemSubclass: detail.item_subclass?.name?.en_US || '',
        iconUrl,
        level: detail.level || 0,
      });

      item = queries.getItem(itemId);
    }

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ item: normalizeItem(item) });
  } catch (err) {
    next(err);
  }
});

function normalizeItem(row) {
  return {
    id: row.id,
    name: row.name,
    quality: row.quality,
    itemClass: row.item_class,
    itemSubclass: row.item_subclass,
    iconUrl: row.icon_url,
    level: row.level,
  };
}

module.exports = router;

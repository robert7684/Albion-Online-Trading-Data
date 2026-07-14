const { Router } = require('express');
const config = require('../config');
const { queries } = require('../db');
const { getConnectedRealms, getConnectedRealmDetail } = require('../api/blizzard');

const router = Router();

/**
 * GET /api/realms
 * Returns all connected realms, cached in SQLite.
 * Auto-refreshes when cache expires.
 */
router.get('/', async (req, res, next) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const cached = queries.getAllRealms();
    const ageRow = queries.getRealmsAge();
    const now = Math.floor(Date.now() / 1000);
    const isStale = !ageRow?.oldest || (now - ageRow.oldest) > config.cache.ttl;

    if (cached.length > 0 && !isStale && !forceRefresh) {
      return res.json({ realms: cached, fromCache: true });
    }

    // Fetch from Blizzard API
    const data = await getConnectedRealms();
    const realmIds = (data.connected_realms || []).map((r) => {
      const match = r.href.match(/connected-realm\/(\d+)/);
      return match ? parseInt(match[1], 10) : null;
    }).filter(Boolean);

    // Fetch details for each realm (batched)
    const realms = [];
    const batchSize = 10;

    for (let i = 0; i < realmIds.length; i += batchSize) {
      const batch = realmIds.slice(i, i + batchSize);
      const details = await Promise.allSettled(
        batch.map((id) => getConnectedRealmDetail(id))
      );

      for (const result of details) {
        if (result.status !== 'fulfilled') continue;
        const detail = result.value;
        const realmInfo = detail.realms?.[0];
        if (!realmInfo) continue;

        const realm = {
          id: detail.id,
          name: realmInfo.name?.en_US || realmInfo.name || `Realm ${detail.id}`,
          slug: realmInfo.slug || '',
          population: detail.population?.type || '',
          timezone: realmInfo.timezone || '',
        };

        queries.upsertRealm(realm);
        realms.push(realm);
      }
    }

    res.json({ realms: realms.length > 0 ? realms : cached, fromCache: false });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

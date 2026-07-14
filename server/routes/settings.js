const { Router } = require('express');
const config = require('../config');
const { queries } = require('../db');
const { getActiveServer } = require('../api/albion');

const router = Router();

/**
 * GET /api/settings
 */
router.get('/', (req, res) => {
  const activeServer = getActiveServer();
  const settings = {
    server: activeServer.id,
    serverName: activeServer.name,
    taxRate: parseFloat(queries.getSetting('taxRate')) || 0.065,
    refreshInterval: parseInt(queries.getSetting('refreshInterval') || String(config.cache.refreshInterval), 10),
    preferredCities: (queries.getSetting('preferredCities') || 'Caerleon,Martlock,Bridgewatch').split(','),
    watchlist: (queries.getSetting('watchlist') || '').split(',').filter(Boolean)
  };
  res.json(settings);
});

/**
 * PUT /api/settings
 */
router.put('/', (req, res) => {
  const updates = {};
  
  if (req.body.taxRate !== undefined) {
    queries.upsertSetting('taxRate', String(req.body.taxRate));
    updates.taxRate = req.body.taxRate;
  }
  
  if (req.body.refreshInterval !== undefined) {
    queries.upsertSetting('refreshInterval', String(req.body.refreshInterval));
    updates.refreshInterval = req.body.refreshInterval;
  }
  
  if (req.body.preferredCities !== undefined) {
    const cities = Array.isArray(req.body.preferredCities) ? req.body.preferredCities.join(',') : req.body.preferredCities;
    queries.upsertSetting('preferredCities', cities);
    updates.preferredCities = req.body.preferredCities;
  }
  
  if (req.body.watchlist !== undefined) {
    const watchlist = Array.isArray(req.body.watchlist) ? req.body.watchlist.join(',') : req.body.watchlist;
    queries.upsertSetting('watchlist', watchlist);
    updates.watchlist = req.body.watchlist;
  }

  if (req.body.server) {
    // Only save valid servers
    if (config.SERVERS[req.body.server]) {
      queries.upsertSetting('server', req.body.server);
      updates.server = req.body.server;
    }
  }

  res.json({ updated: updates, message: 'Settings saved successfully' });
});

module.exports = router;

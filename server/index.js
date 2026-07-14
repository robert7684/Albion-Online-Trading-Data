const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const { initDb, loadSettingsCache, pool } = require('./db');
const { getPrices, getGoldPrices, getActiveServer } = require('./api/albion');

async function startServer() {
  await initDb();
  await loadSettingsCache();
  
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use('/api/market', require('./routes/market'));
  app.use('/api/gold', require('./routes/gold'));
  app.use('/api/profit', require('./routes/profit'));
  app.use('/api/blackmarket', require('./routes/blackmarket'));
  app.use('/api/refining', require('./routes/refining'));
  app.use('/api/settings', require('./routes/settings'));
  app.use('/api/transport', require('./routes/transport'));
  app.use('/api/pathfinder', require('./routes/pathfinder'));

  // Dashboard Aggregated Endpoint
  app.get('/api/dashboard', async (req, res, next) => {
    try {
      const dbRes = await pool.query("SELECT id FROM items WHERE category IN ('Weapons', 'Armor', 'Accessories', 'Mounts') LIMIT 5");
      const topItems = dbRes.rows.map(row => row.id).join(',');
      
      const prices = topItems ? await getPrices(topItems, { locations: 'Caerleon,Martlock' }) : [];
      const gold = await getGoldPrices({ count: 1 });
      const activeServer = getActiveServer();
      
      res.json({
        prices,
        gold: gold[0] || null,
        server: activeServer.name,
        lastUpdated: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  app.use((err, req, res, _next) => {
    console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
    const status = err.status || 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
      status,
    });
  });

  process.on('SIGINT', () => {
    console.log('\n[INFO] Shutting down gracefully...');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    process.exit(0);
  });

  app.listen(config.port, () => {
    console.log(`
  ╔════════════════════════════════════════════════╗
  ║   Albion Online Trade Tracker                  ║
  ║   Running on http://localhost:${config.port}            ║
  ║   API: Public (No Auth Required)               ║
  ╚════════════════════════════════════════════════╝
    `);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

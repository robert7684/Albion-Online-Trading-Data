const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/albion',
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

async function initDb() {
  const client = await pool.connect();
  try {
    // App Settings Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS app_settings (
        key VARCHAR(255) PRIMARY KEY,
        value TEXT
      )
    `);

    // Complete Items Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        category VARCHAR(100),
        tier INTEGER,
        enchantment INTEGER
      )
    `);

    // Map Topology Tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS zones (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255),
        type VARCHAR(100),
        x FLOAT DEFAULT 0,
        y FLOAT DEFAULT 0
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS zone_connections (
        id SERIAL PRIMARY KEY,
        from_zone VARCHAR(50) REFERENCES zones(id) ON DELETE CASCADE,
        to_zone VARCHAR(50) REFERENCES zones(id) ON DELETE CASCADE,
        UNIQUE (from_zone, to_zone)
      )
    `);
    
    // Seed default settings if empty
    const res = await client.query("SELECT COUNT(*) as count FROM app_settings");
    if (parseInt(res.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO app_settings (key, value) VALUES
        ('taxRate', '0.065'),
        ('refreshInterval', '300000'),
        ('preferredCities', 'Caerleon,Martlock,Bridgewatch'),
        ('watchlist', ''),
        ('server', 'west')
      `);
    }

    console.log('[INFO] PostgreSQL Database initialized successfully.');
  } finally {
    client.release();
  }
}

// Queries wrapper for backwards compatibility with the rest of the app
const queries = {
  getSetting: async (key) => {
    const res = await pool.query('SELECT value FROM app_settings WHERE key = $1', [key]);
    return res.rows.length ? res.rows[0].value : null;
  },
  
  upsertSetting: async (key, value) => {
    await pool.query(`
      INSERT INTO app_settings (key, value) 
      VALUES ($1, $2) 
      ON CONFLICT (key) DO UPDATE SET value = $2
    `, [key, value]);
  },
  
  // Gets a setting synchronously is not possible with pg in node, 
  // so we need to refactor places that use queries.getSetting synchronously.
  // Wait, I used synchronous queries in api/albion.js `getActiveServer()`!
  // This is a problem because pg is async only.
  // We will need an in-memory cache for settings that syncs from the DB.
};

// In-Memory cache for fast sync access (required by api/albion.js)
const settingsCache = {};

async function loadSettingsCache() {
  const res = await pool.query('SELECT key, value FROM app_settings');
  res.rows.forEach(row => {
    settingsCache[row.key] = row.value;
  });
}

// Override queries with caching wrapper
const cachedQueries = {
  getSetting: (key) => {
    return settingsCache[key] || null;
  },
  upsertSetting: async (key, value) => {
    settingsCache[key] = value;
    await queries.upsertSetting(key, value);
  }
};

module.exports = {
  pool,
  initDb,
  loadSettingsCache,
  queries: cachedQueries,
  saveToFile: () => { /* No-op for pg */ }
};

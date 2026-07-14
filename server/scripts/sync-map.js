const fs = require('fs');
const https = require('https');
const { pool, initDb } = require('../db');

const URL = 'https://raw.githubusercontent.com/broderickhyman/ao-bin-dumps/master/cluster/world.json';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Node.js' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function syncMap() {
  console.log('[INFO] Connecting to database...');
  await initDb();

  console.log(`[INFO] Downloading map data from ${URL}...`);
  try {
    const data = await fetchJson(URL);
    
    if (!data.world || !data.world.clusters || !data.world.clusters.cluster) {
      throw new Error('Invalid JSON structure: missing world.clusters.cluster');
    }

    const clusters = data.world.clusters.cluster;
    console.log(`[INFO] Downloaded ${clusters.length} clusters. Processing...`);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Clear old data to prevent stale connections
      await client.query('TRUNCATE TABLE zone_connections CASCADE');
      await client.query('TRUNCATE TABLE zones CASCADE');

      let zoneCount = 0;
      let connCount = 0;

      const validZones = new Set();

      for (const c of clusters) {
        const id = c['@id'];
        const name = c['@displayname'] || id;
        const type = c['@type'] || 'UNKNOWN';
        
        let x = 0, y = 0;
        if (c['@worldmapposition']) {
          const parts = c['@worldmapposition'].split(' ');
          if (parts.length === 2) {
            x = parseFloat(parts[0]);
            y = parseFloat(parts[1]);
          }
        }

        if (!id) continue;
        validZones.add(id);

        await client.query(
          'INSERT INTO zones (id, name, type, x, y) VALUES ($1, $2, $3, $4, $5)',
          [id, name, type, x, y]
        );
        zoneCount++;
      }

      for (const c of clusters) {
        const id = c['@id'];
        if (!id) continue;

        if (c.exits && c.exits.exit) {
          const exits = Array.isArray(c.exits.exit) ? c.exits.exit : [c.exits.exit];
          for (const exit of exits) {
            let target = exit['@targetid'];
            if (!target) continue;
            
            if (target.includes('@')) {
              target = target.split('@')[1];
            }

            if (validZones.has(target)) {
              await client.query(
                `INSERT INTO zone_connections (from_zone, to_zone) 
                 VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                [id, target]
              );
              connCount++;
            }
          }
        }
      }

      await client.query('COMMIT');
      console.log(`[INFO] Map sync complete! Inserted ${zoneCount} zones and ${connCount} connections.`);

    } catch (err) {
      await client.query('ROLLBACK');
      console.error('[ERROR] Transaction failed, rolled back.', err);
    } finally {
      client.release();
    }

  } catch (err) {
    console.error('[ERROR] Failed to fetch or parse map data:', err.message);
  } finally {
    await pool.end();
  }
}

syncMap();

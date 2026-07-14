const { pool, initDb } = require('../db');
const https = require('https');

const ITEMS_URL = 'https://raw.githubusercontent.com/broderickhyman/ao-bin-dumps/master/formatted/items.json';

function determineCategory(id) {
  if (id.includes('_BAG') || id.includes('_CAPE')) return 'Accessories';
  if (id.includes('_HEAD') || id.includes('_ARMOR') || id.includes('_SHOES')) return 'Armor';
  if (id.includes('_MAIN_') || id.includes('_2H_') || id.includes('_OFF_') || id.match(/_SWORD|_BOW|_STAFF|_MACE|_HAMMER|_SPEAR|_AXE|_DAGGER|_CROSSBOW|_KNUCKLE/)) return 'Weapons';
  if (id.includes('_MOUNT_')) return 'Mounts';
  if (id.includes('_MEAL') || id.includes('_POTION')) return 'Consumables';
  if (id.includes('_WOOD') || id.includes('_ROCK') || id.includes('_ORE') || id.includes('_HIDE') || id.includes('_FIBER')) return 'Resources';
  if (id.includes('_PLANKS') || id.includes('_STONEBLOCK') || id.includes('_METALBAR') || id.includes('_LEATHER') || id.includes('_CLOTH')) return 'Refined Resources';
  return 'Other';
}

function determineTierAndEnchantment(id) {
  let tier = 0;
  let enchantment = 0;
  
  const tierMatch = id.match(/^T(\d+)/);
  if (tierMatch) {
    tier = parseInt(tierMatch[1], 10);
  }
  
  const enchantMatch = id.match(/@(\d+)$/);
  if (enchantMatch) {
    enchantment = parseInt(enchantMatch[1], 10);
  }
  
  return { tier, enchantment };
}

async function fetchItems() {
  return new Promise((resolve, reject) => {
    https.get(ITEMS_URL, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

async function seed() {
  console.log('[INFO] Starting database initialization...');
  await initDb();
  
  console.log('[INFO] Fetching items from ao-bin-dumps (broderickhyman)...');
  const rawItems = await fetchItems();
  
  console.log(`[INFO] Fetched ${rawItems.length} raw items. Parsing and filtering...`);
  
  const validItems = [];
  
  for (const item of rawItems) {
    const id = item.UniqueName;
    const name = item.LocalizedNames && item.LocalizedNames['EN-US'] ? item.LocalizedNames['EN-US'] : id;
    
    // Skip empty names or internal dev items
    if (!name || name.startsWith('@') || id.includes('IGNORE')) continue;
    
    const category = determineCategory(id);
    // Let's filter out trash and dev items by only keeping categories we care about
    if (category === 'Other') continue;
    
    const { tier, enchantment } = determineTierAndEnchantment(id);
    
    validItems.push({ id, name, category, tier, enchantment });
  }
  
  console.log(`[INFO] Found ${validItems.length} valid tradeable items. Inserting to PostgreSQL...`);
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Clear existing
    await client.query('TRUNCATE TABLE items');
    
    // Batch insert
    let valueStrings = [];
    let values = [];
    let paramIndex = 1;
    
    for (let i = 0; i < validItems.length; i++) {
      const item = validItems[i];
      valueStrings.push(`($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`);
      values.push(item.id, item.name, item.category, item.tier, item.enchantment);
      
      // PostgreSQL max parameters is 65535, we do chunks of 5000 items (25000 parameters)
      if (valueStrings.length === 5000 || i === validItems.length - 1) {
        console.log(`[INFO] Inserting chunk of ${valueStrings.length} items...`);
        const query = 'INSERT INTO items (id, name, category, tier, enchantment) VALUES ' + valueStrings.join(', ');
        await client.query(query, values);
        
        // Reset for next chunk
        valueStrings = [];
        values = [];
        paramIndex = 1;
      }
    }
    
    await client.query('COMMIT');
    console.log('[SUCCESS] Items seeded successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[ERROR] Failed to seed items:', err);
  } finally {
    client.release();
    pool.end();
  }
}

seed().catch(err => {
  console.error('[ERROR] Fatal error during seeding:', err);
  process.exit(1);
});

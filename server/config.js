require('dotenv').config();

const SERVERS = {
  west: { id: 'west', url: 'https://west.albion-online-data.com', name: 'Americas (West)' },
  europe: { id: 'europe', url: 'https://europe.albion-online-data.com', name: 'Europe' },
  east: { id: 'east', url: 'https://east.albion-online-data.com', name: 'Asia (East)' },
};

const config = Object.freeze({
  SERVERS,
  
  // Default fallback if not in DB
  defaultServer: 'west',
  
  port: parseInt(process.env.PORT, 10) || 3000,
  
  cache: Object.freeze({
    ttl: parseInt(process.env.CACHE_TTL, 10) || 300,
    refreshInterval: parseInt(process.env.REFRESH_INTERVAL, 10) || 300,
  }),
  
  db: Object.freeze({
    path: process.env.DB_PATH || './data/albion_tracker.db',
  }),
  
  cities: [
    'Bridgewatch', 'Caerleon', 'Fort Sterling', 'Lymhurst', 'Martlock', 'Thetford',
    'Brecilien', 'Black Market'
  ]
});

module.exports = config;

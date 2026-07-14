const config = require('../config');
const { queries } = require('../db');

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

function getActiveServer() {
  const serverId = queries.getSetting('server') || config.defaultServer;
  return config.SERVERS[serverId] || config.SERVERS[config.defaultServer];
}

/**
 * Albion Online Data Project API Client
 */
async function albionFetch(endpoint, params = {}) {
  const activeServer = getActiveServer();
  const url = new URL(endpoint, activeServer.url);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new ApiError(response.status, await response.text());
      }

      return response.json();
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES && !(err instanceof ApiError && err.status < 500)) {
        await sleep(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

class ApiError extends Error {
  constructor(status, message) {
    super(`Albion API error ${status}: ${message}`);
    this.status = status;
    this.name = 'ApiError';
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getPrices(itemIds, options = {}) {
  const ids = Array.isArray(itemIds) ? itemIds.join(',') : itemIds;
  const params = {};
  if (options.locations) {
    params.locations = Array.isArray(options.locations) ? options.locations.join(',') : options.locations;
  }
  if (options.qualities) {
    params.qualities = Array.isArray(options.qualities) ? options.qualities.join(',') : options.qualities;
  }
  
  return albionFetch(`/api/v2/stats/prices/${ids}.json`, params);
}

async function getHistory(itemIds, options = {}) {
  const ids = Array.isArray(itemIds) ? itemIds.join(',') : itemIds;
  const params = {
    'time-scale': options.timeScale || 24,
  };
  if (options.locations) {
    params.locations = Array.isArray(options.locations) ? options.locations.join(',') : options.locations;
  }
  
  return albionFetch(`/api/v2/stats/history/${ids}.json`, params);
}

async function getGoldPrices(options = {}) {
  return albionFetch('/api/v2/stats/gold', options);
}

module.exports = {
  albionFetch,
  ApiError,
  getPrices,
  getHistory,
  getGoldPrices,
  getActiveServer
};

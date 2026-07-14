const config = require('../config');
const { getAccessToken, invalidateToken } = require('../auth');

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

/**
 * Centralized Blizzard API client.
 * All external API calls go through this module for consistent
 * error handling, auth, namespace injection, and retries.
 */
async function blizzardFetch(endpoint, { namespace, params = {} } = {}) {
  const token = await getAccessToken();
  const url = new URL(endpoint, config.blizzard.apiBase);

  // Inject required query params
  const ns = namespace || config.blizzard.namespace;
  url.searchParams.set('namespace', ns);
  url.searchParams.set('locale', config.blizzard.locale);
  url.searchParams.set('access_token', token);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url.toString());

      if (response.status === 401) {
        // Token expired, refresh and retry once
        invalidateToken();
        const newToken = await getAccessToken();
        url.searchParams.set('access_token', newToken);
        const retryResponse = await fetch(url.toString());

        if (!retryResponse.ok) {
          throw new ApiError(retryResponse.status, await retryResponse.text());
        }
        return retryResponse.json();
      }

      if (response.status === 429) {
        // Rate limited — wait and retry
        const retryAfter = parseInt(response.headers.get('Retry-After') || '2', 10);
        await sleep(retryAfter * 1000);
        continue;
      }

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
    super(`Blizzard API error ${status}: ${message}`);
    this.status = status;
    this.name = 'ApiError';
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Convenience methods for common API calls ───────────────────────

async function getConnectedRealms() {
  return blizzardFetch('/data/wow/connected-realm/index');
}

async function getConnectedRealmDetail(realmId) {
  return blizzardFetch(`/data/wow/connected-realm/${realmId}`);
}

async function getRealmAuctions(connectedRealmId) {
  return blizzardFetch(`/data/wow/connected-realm/${connectedRealmId}/auctions`);
}

async function getCommodities() {
  return blizzardFetch('/data/wow/auctions/commodities');
}

async function getItemDetail(itemId) {
  return blizzardFetch(`/data/wow/item/${itemId}`, {
    namespace: config.blizzard.staticNamespace,
  });
}

async function getItemMedia(itemId) {
  return blizzardFetch(`/data/wow/media/item/${itemId}`, {
    namespace: config.blizzard.staticNamespace,
  });
}

async function searchItems(name, options = {}) {
  const params = {
    'name.en_US': name,
    orderby: 'name',
    _pageSize: options.pageSize || 50,
    _page: options.page || 1,
  };
  return blizzardFetch('/data/wow/search/item', {
    namespace: config.blizzard.staticNamespace,
    params,
  });
}

async function getItemClasses() {
  return blizzardFetch('/data/wow/item-class/index', {
    namespace: config.blizzard.staticNamespace,
  });
}

module.exports = {
  blizzardFetch,
  ApiError,
  getConnectedRealms,
  getConnectedRealmDetail,
  getRealmAuctions,
  getCommodities,
  getItemDetail,
  getItemMedia,
  searchItems,
  getItemClasses,
};

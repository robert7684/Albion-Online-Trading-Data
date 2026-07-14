const config = require('./config');

let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Fetches and caches an OAuth2 access token using Blizzard Client Credentials flow.
 * Automatically refreshes the token 60 seconds before expiry.
 */
async function getAccessToken() {
  const now = Date.now();
  const bufferMs = 60_000;

  if (cachedToken && now < tokenExpiresAt - bufferMs) {
    return cachedToken;
  }

  const { clientId, clientSecret, authUrl } = config.blizzard;

  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing BLIZZARD_CLIENT_ID or BLIZZARD_CLIENT_SECRET. ' +
      'Please configure them in your .env file or via the Settings page.'
    );
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch(authUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Blizzard OAuth failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = now + data.expires_in * 1000;

  return cachedToken;
}

/**
 * Invalidates the cached token so the next call fetches a fresh one.
 */
function invalidateToken() {
  cachedToken = null;
  tokenExpiresAt = 0;
}

module.exports = { getAccessToken, invalidateToken };

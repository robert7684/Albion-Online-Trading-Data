# Architecture & File Mapping (AI Context)

This document serves as a map of the `Albion Trade Tracker` project architecture. It provides context on the flow and purpose of each directory and file to help you (the AI) quickly understand and navigate the codebase without having to manually read every file.

## 1. High-Level Architecture
- **Type**: Single Page Application (SPA)
- **Frontend**: Vanilla JavaScript (ES6+), custom CSS (`public/`)
- **Backend**: Node.js, Express.js (`server/`)
- **Database**: PostgreSQL (with `pg` node module)
- **External Dependencies**: Albion Online Data Project API, GitHub `ao-bin-dumps` for game data.

**Core Philosophy**: "No hardcode, must sync." The application avoids hardcoding game variables (like item IDs, map topology) and instead relies on synchronization scripts (`server/scripts/`) to fetch dynamic data directly from game dumps.

---

## 2. Directory Structure & File Roles

### Root Level
- `package.json` / `package-lock.json`: Node dependencies (Express, pg, axios, etc.) and npm scripts.
  - *Key Script*: `npm run dev` starts the Express server (`node server/index.js`).
- `.env` / `.env.example`: Environment variables (DB credentials, API keys, Port configurations).
- `world.json` / `cluster_world.json` / `formatted_world.json`: (Legacy/Raw) game dump files often used by sync scripts.

### `/server` (Backend)
Contains the Express.js API, database connection, routing, and synchronization scripts.

- `index.js`: The entry point. Initializes PostgreSQL, mounts API routes, and serves static files from `public/`.
- `db.js`: Database connection pool and SQL Schema initialization (`CREATE TABLE IF NOT EXISTS`).
- `config.js` / `auth.js`: Server configuration and optional authentication middleware (currently public API).

#### `/server/routes` (API Endpoints)
- `market.js`: (`/api/market/*`) Fetches live prices from Albion Data API and stores/reads them from the database.
- `items.js`: (`/api/items/*`) Returns list of items, categories, tiers from the database.
- `profit.js`: (`/api/profit/*`) Calculates flipping profits, factoring in buy/sell taxes.
- `pathfinder.js`: (`/api/pathfinder/*`) Core navigation engine. Implements Dijkstra's algorithm to calculate fastest/safest routes between cities. Calculates duration and cardinal directions based on map X/Y coordinates.
- `transport.js`: (`/api/transport/*`) Aggregates market prices and pathfinding to find profitable trade routes.
- `refining.js`: (`/api/refining/*`) Calculates refining profit margins (resources -> refined materials).
- `blackmarket.js`: (`/api/blackmarket/*`) Fetches Black Market specific prices (Caerleon).
- `gold.js`: (`/api/gold/*`) Tracks Gold to Silver conversion rates.
- `history.js` / `realms.js` / `auctions.js` / `settings.js`: Supplementary data endpoints.

#### `/server/scripts` (Cron & Data Sync)
- `sync-map.js`: Fetches `world.json` from `ao-bin-dumps`. Parses the map topology (zones, coordinates, types) and graph connections (edges) into the PostgreSQL `zones` and `zone_connections` tables.
- `seed-items.js`: Seeds the database with item metadata (IDs, names, categories, tiers) by fetching from the official game data repository.

#### `/server/api` (External Integrations)
- `albion.js`: Wrapper/Helper for calling the external *Albion Online Data Project API*.

---

### `/public` (Frontend)
The web client, built completely without frameworks (No React/Vue). It uses a custom hash-based router.

- `index.html`: The main HTML skeleton. Contains the sidebar navigation and a `<main id="app">` container where pages are dynamically mounted.
- `js/router.js`: Custom SPA router. Listens to `hashchange` events and mounts the corresponding page script (e.g., `#market` mounts `pages/market.js`).
- `js/api.js`: Wrapper around the native `fetch()` API for making requests to the `/api/*` endpoints.
- `js/config.js`: Global configuration constants (e.g., Tax rates, list of Cities).

#### `/public/js/pages` (Views)
Each file exports a `mount(container)` function which renders HTML strings and attaches event listeners.
- `dashboard.js`: The home page summarizing overall market health and quick links.
- `market.js`: The Market Price Tracker UI.
- `transport.js`: The Transport Route UI. Includes the *Smart GPS Navigator* (interactive Metro Map UI) built with CSS flexbox and math from `pathfinder.js`.
- `profit.js`: Arbitrage profit calculator UI.
- `blackmarket.js`: Caerleon Black market UI.
- `refining.js`: Refining calculator UI.
- `gold.js` / `guide.js` / `search.js` / `settings.js` / `item-detail.js`: Other various UIs.

#### `/public/js/components` (Reusable UI Parts)
- `data-table.js`: A robust table generator with sorting, pagination, and skeleton loading states.
- `item-card.js`: UI card for displaying items with tier borders.
- `price-chart.js`: Chart rendering logic (using external libraries if applicable, or canvas).
- `header.js`: Top navigation/header component.
- `city-compare.js`: UI widget to compare an item across multiple cities.

#### `/public/css` (Styling)
- `design-system.css`: Core design tokens (CSS Variables for colors, spacing, typography, tier borders, animations).
- `components.css`: Styles for reusable components (buttons, badges, inputs, cards, data-tables).
- `pages.css`: Specific overrides for individual pages.

---

## 3. Data Flow Example: "Find Transport Route"
1. **User Action:** Clicks "Find Route" in `public/js/pages/transport.js`.
2. **Frontend:** Makes a `fetch()` request to `/api/transport/routes?from=Bridgewatch&to=Caerleon`.
3. **Backend (`transport.js`):** Queries database/Albion API for price differences between the two cities.
4. **Frontend:** Makes a concurrent `fetch()` request to `/api/pathfinder?from=Bridgewatch&to=Caerleon`.
5. **Backend (`pathfinder.js`):** 
   - Loads the node graph from PostgreSQL `zones` and `zone_connections`.
   - Runs Dijkstra's algorithm to find the shortest/safest path.
   - Calculates duration and cardinal direction (`exitDirection`) for each node based on `x, y` coords.
   - Returns the `actualPath` JSON array.
6. **Frontend (`transport.js`):** Receives the JSON and renders the "Smart GPS Directions" Metro Map using CSS flexbox, appending directional tooltips below each node.

## Notes for AI Context
- When implementing new features, always look to `server/scripts/` to verify if data can be fetched dynamically rather than hardcoding constants.
- The UI strictly adheres to a "sci-fi/cyberpunk/modern" design aesthetic defined in `design-system.css`. Re-use existing CSS classes (e.g., `card`, `badge`, `text-gold`, `animate-fade-in`) before writing inline styles.

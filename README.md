# Albion Trade Tracker

Albion Trade Tracker is a comprehensive tool designed for Albion Online players to track market prices, calculate transport and refining profits, and find the most efficient travel routes across the Royal Continent.

## Features

- **Market Price Tracker:** Real-time synchronization of item prices across all major cities (Bridgewatch, Caerleon, Fort Sterling, Lymhurst, Martlock, Thetford, etc.) using the Albion Online Data API.
- **Profit Finder (Transport):** Calculates arbitrage opportunities (buy low, sell high) between cities, factoring in taxes and safe/dangerous zone travel.
- **Smart GPS Pathfinder:** Calculates the fastest or safest physical travel route between cities using Dijkstra's algorithm. It includes an interactive Metro-style UI indicating compass exit directions (North, South-East, etc.) and probability-based Avalon/Mists shortcuts.
- **Refining Calculator:** Helps crafters and refiners find the most profitable tier and city for refining raw materials.
- **Black Market Tracker:** Specialized tracker for Black Market flipping in Caerleon.

## Technology Stack

### Backend
- **Node.js & Express:** Lightweight, fast API server.
- **PostgreSQL:** Reliable database for storing item metadata, map topology, and historical market data.
- **Dijkstra's Algorithm:** Used for spatial pathfinding across 1,200+ connected zones.

### Frontend
- **Vanilla JavaScript SPA:** No heavy frameworks. Uses a custom `#hash` based router (`router.js`) for lightning-fast page navigation.
- **CSS3 Design System:** Custom-built, sci-fi/metro aesthetics utilizing CSS variables, Flexbox/Grid, and micro-animations.
- **Lucide Icons:** Open-source beautiful icons.

## Installation & Setup

1. **Prerequisites:**
   - Node.js (v16+)
   - PostgreSQL installed and running locally.

2. **Database Setup:**
   Create a database (e.g., `albion_tracker`). The application will automatically create the required tables (`zones`, `zone_connections`, `items`, etc.) upon starting.

3. **Environment Variables:**
   Rename `.env.example` to `.env` and configure your database credentials:
   ```env
   DB_USER=postgres
   DB_PASSWORD=yourpassword
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=albion_tracker
   PORT=3000
   ```

4. **Install Dependencies:**
   ```bash
   npm install
   ```

5. **Start the Server:**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

## Map Topology Sync
To utilize the Smart GPS Pathfinder, the system requires the map coordinates from the official Albion Online dumps.
Run the sync script to populate your database with map nodes and edges:
```bash
node server/scripts/sync-map.js
```

## Contributing
Pull requests are welcome. Ensure that all modifications adhere to the "no hardcode, must sync" rule, pulling dynamic values from the game API or official dump repositories.

## License
MIT License

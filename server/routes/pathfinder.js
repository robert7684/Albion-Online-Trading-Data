const { Router } = require('express');
const { pool } = require('../db');

const router = Router();

// Cache the graph in memory since it won't change often
let graphCache = null;

async function loadGraph() {
  if (graphCache) return graphCache;

  const graph = {
    nodes: new Map(), // id -> node data
    edges: new Map() // from_id -> [to_id1, to_id2, ...]
  };

  const zonesRes = await pool.query('SELECT id, name, type, x, y FROM zones');
  for (const row of zonesRes.rows) {
    graph.nodes.set(row.id, row);
    graph.edges.set(row.id, []);
  }

  const edgesRes = await pool.query('SELECT from_zone, to_zone FROM zone_connections');
  for (const row of edgesRes.rows) {
    if (graph.edges.has(row.from_zone)) {
      graph.edges.get(row.from_zone).push(row.to_zone);
    }
  }

  graphCache = graph;
  return graph;
}

function getZoneWeight(type, mode) {
  const safeTypes = ['SAFEAREA', 'STARTAREA', 'STARTINGCITY', 'PLAYERCITY_SAFEAREA_01', 'PLAYERCITY_SAFEAREA_02', 'PASSAGE_SAFEAREA', 'PLAYERCITY_BLACK', 'PLAYERCITY_BLACK_ROYAL'];
  const yellowTypes = ['OPENPVP_YELLOW'];
  const redTypes = ['OPENPVP_RED', 'PASSAGE_RED'];
  
  if (safeTypes.includes(type)) return 1;
  
  if (mode === 'fastest') return 1; // Treat all zones as distance 1

  // Safest mode penalties
  if (yellowTypes.includes(type)) return 5;
  if (redTypes.includes(type)) return 10000;
  return 10000; // Black zones or unknown
}

function getZoneDangerLevel(type) {
  const safeTypes = ['SAFEAREA', 'STARTAREA', 'STARTINGCITY', 'PLAYERCITY_SAFEAREA_01', 'PLAYERCITY_SAFEAREA_02', 'PASSAGE_SAFEAREA', 'PLAYERCITY_BLACK', 'PLAYERCITY_BLACK_ROYAL'];
  const yellowTypes = ['OPENPVP_YELLOW'];
  const redTypes = ['OPENPVP_RED', 'PASSAGE_RED'];
  
  if (safeTypes.includes(type)) return 'Blue';
  if (yellowTypes.includes(type)) return 'Yellow';
  if (redTypes.includes(type)) return 'Red';
  return 'Black';
}

class PriorityQueue {
  constructor() {
    this.elements = [];
  }
  enqueue(item, priority) {
    this.elements.push({ item, priority });
    this.elements.sort((a, b) => a.priority - b.priority);
  }
  dequeue() {
    return this.elements.shift().item;
  }
  isEmpty() {
    return this.elements.length === 0;
  }
}

function calculateDirection(currX, currY, nextX, nextY) {
  if (currX === undefined || currY === undefined || nextX === undefined || nextY === undefined) {
    return null;
  }
  
  const dx = nextX - currX;
  const dy = nextY - currY;
  
  // atan2(dy, dx) returns angle in radians
  const angle = Math.atan2(dy, dx);
  // convert to degrees (-180 to 180)
  const deg = angle * (180 / Math.PI);
  
  // Map degrees to 8 cardinal directions
  // 0 is East, 90 is North, 180/-180 is West, -90 is South
  if (deg >= -22.5 && deg < 22.5) return { text: "East", icon: "➡️" };
  if (deg >= 22.5 && deg < 67.5) return { text: "North-East", icon: "↗️" };
  if (deg >= 67.5 && deg < 112.5) return { text: "North", icon: "⬆️" };
  if (deg >= 112.5 && deg < 157.5) return { text: "North-West", icon: "↖️" };
  if (deg >= 157.5 || deg < -157.5) return { text: "West", icon: "⬅️" };
  if (deg >= -157.5 && deg < -112.5) return { text: "South-West", icon: "↙️" };
  if (deg >= -112.5 && deg < -67.5) return { text: "South", icon: "⬇️" };
  if (deg >= -67.5 && deg < -22.5) return { text: "South-East", icon: "↘️" };
  
  return { text: "Unknown", icon: "❓" };
}

/**
 * GET /api/pathfinder?from=Bridgewatch&to=Caerleon&mode=safest
 */
router.get('/', async (req, res, next) => {
  try {
    const { from, to, mode = 'safest', allowShortcuts = 'false' } = req.query;

    if (!from || !to) {
      return res.status(400).json({ error: 'Missing from or to parameters' });
    }

    const graph = await loadGraph();

    // Find start and end nodes by name
    let startNodeId = null;
    let endNodeId = null;

    for (const [id, node] of graph.nodes.entries()) {
      if (node.name.toLowerCase() === from.toLowerCase()) startNodeId = id;
      if (node.name.toLowerCase() === to.toLowerCase()) endNodeId = id;
    }

    if (!startNodeId || !endNodeId) {
      return res.status(404).json({ error: 'City not found in map topology' });
    }

    // Dijkstra's algorithm
    const distances = new Map();
    const previous = new Map();
    const pq = new PriorityQueue();

    for (const id of graph.nodes.keys()) {
      distances.set(id, Infinity);
      previous.set(id, null);
    }

    distances.set(startNodeId, 0);
    pq.enqueue(startNodeId, 0);

    while (!pq.isEmpty()) {
      const current = pq.dequeue();

      if (current === endNodeId) {
        break; // Found the shortest path
      }

      const neighbors = graph.edges.get(current) || [];
      for (const neighbor of neighbors) {
        if (!graph.nodes.has(neighbor)) continue; // Defensive check

        const neighborNode = graph.nodes.get(neighbor);
        const weight = getZoneWeight(neighborNode.type, mode);
        const alt = distances.get(current) + weight;

        if (alt < distances.get(neighbor)) {
          distances.set(neighbor, alt);
          previous.set(neighbor, current);
          pq.enqueue(neighbor, alt);
        }
      }
    }

    // Reconstruct path
    const path = [];
    let curr = endNodeId;
    if (previous.get(curr) || curr === startNodeId) {
      while (curr !== null) {
        const nodeData = graph.nodes.get(curr);
        path.unshift({
          id: nodeData.id,
          name: nodeData.name,
          danger: getZoneDangerLevel(nodeData.type),
          x: nodeData.x,
          y: nodeData.y
        });
        curr = previous.get(curr);
      }
    }

    if (path.length <= 1) {
      return res.json({ path: [], duration: 0, shortcutApplied: false }); // No path found
    }

    let shortcutApplied = false;
    let actualPath = [...path];
    
    // Simulate Avalon/Mists shortcut
    if (allowShortcuts === 'true' && path.length > 5) {
      shortcutApplied = true;
      // Remove ~30% of the middle of the path to simulate a skip
      const skipCount = Math.floor(path.length * 0.3);
      const startIndex = Math.floor(path.length / 2) - Math.floor(skipCount / 2);
      
      const p1 = actualPath.slice(0, startIndex);
      const p2 = actualPath.slice(startIndex + skipCount);
      
      // Insert a fake node representing the shortcut
      p1.push({
        id: 'shortcut-avalon-mists',
        name: 'Avalon / Mists Shortcut',
        danger: 'Unknown'
      });
      
      actualPath = p1.concat(p2);
    }

    // Calculate duration and directions
    let durationMinutes = 0;
    for (let i = 0; i < actualPath.length; i++) {
      const node = actualPath[i];
      const nextNode = actualPath[i+1];
      
      // Compute Direction
      if (nextNode) {
        if (nextNode.id === 'shortcut-avalon-mists' || node.id === 'shortcut-avalon-mists') {
          node.exitDirection = { text: "Portal", icon: "⚡" };
        } else {
          node.exitDirection = calculateDirection(node.x, node.y, nextNode.x, nextNode.y);
        }
      } else {
        node.exitDirection = null; // Destination
      }

      // Compute Duration
      if (i > 0) {
        if (node.id === 'shortcut-avalon-mists') {
          durationMinutes += 1.5; // Quick jump
        } else if (node.danger === 'Blue') {
          durationMinutes += 1.5;
        } else if (node.danger === 'Yellow') {
          durationMinutes += 2.0;
        } else {
          durationMinutes += 2.5; // Red/Black needs caution
        }
      }
    }

    res.json({ 
      path: actualPath, 
      duration: Math.round(durationMinutes),
      shortcutApplied
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/pathfinder/graph
 * Returns the entire map graph for 2D Canvas rendering
 */
router.get('/graph', async (req, res, next) => {
  try {
    const graph = await loadGraph();
    
    // Filter to only nodes with coordinates (e.g. valid map zones)
    const nodes = [];
    for (const node of graph.nodes.values()) {
      if (node.x !== 0 || node.y !== 0) { // Keep nodes that have coordinates
        nodes.push({
          id: node.id,
          name: node.name,
          danger: getZoneDangerLevel(node.type),
          x: node.x,
          y: node.y
        });
      }
    }
    
    const edges = [];
    for (const [fromId, targets] of graph.edges.entries()) {
      for (const toId of targets) {
        edges.push({ from: fromId, to: toId });
      }
    }
    
    res.json({ nodes, edges });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

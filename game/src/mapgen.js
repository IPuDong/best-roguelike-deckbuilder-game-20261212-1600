// mapgen.js — the tower: 15 floors of branching rooms ending at the
// Hollow Bellkeeper. Paths only ever climb; every node is reachable from
// the start and every path can reach the boss.

export const FLOORS = 15;
export const COLS = 4;

export const NODE_INFO = {
  battle: { icon: 'swords', label: 'Battle' },
  elite: { icon: 'skull', label: 'Elite' },
  event: { icon: 'question', label: 'Event' },
  rest: { icon: 'flame', label: 'Rest' },
  shop: { icon: 'coin', label: 'Shop' },
  treasure: { icon: 'chest', label: 'Treasure' },
  boss: { icon: 'bell', label: 'Boss' },
};

function nodeTypeFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === FLOORS) return 'boss';
  if (floor === 8) return rng.chance(0.7) ? 'treasure' : 'battle';
  if (floor === FLOORS - 1) return rng.chance(0.75) ? 'rest' : 'battle';
  const pairs = [['battle', 46], ['event', 16], ['rest', 12], ['shop', 10], ['treasure', 4]];
  if (floor >= 7) pairs.push(['elite', 12]);
  return rng.weighted(pairs);
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const row = [];
    if (floor === FLOORS) {
      row.push({ id: 'f15c1', floor, col: 1.5, type: 'boss', next: [], visited: false });
    } else {
      // 2-4 rooms per floor, never two in the same column.
      const count = floor === 1 ? 3 : rng.weighted([[2, 3], [3, 5], [4, 2]]);
      const cols = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
      for (const col of cols) {
        row.push({
          id: `f${floor}c${col}`,
          floor,
          col,
          type: nodeTypeFor(rng, floor),
          next: [],
          visited: false,
        });
      }
    }
    floors.push(row);
  }

  // Wire each room to 1-2 rooms above it, preferring nearby columns.
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const links = rng.chance(0.45) && sorted.length > 1 ? 2 : 1;
      for (let i = 0; i < links; i++) {
        if (!node.next.includes(sorted[i].id)) node.next.push(sorted[i].id);
      }
    }
    // No orphan rooms above: every room gets at least one path in.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.next.push(up.id);
      }
    }
  }

  const byId = {};
  for (const row of floors) for (const node of row) byId[node.id] = node;
  return { floors, byId };
}

// Rooms the player may step to next: floor 1 at the start, then the
// current room's outgoing paths.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.floors[0].slice();
  return map.byId[currentId].next.map((id) => map.byId[id]);
}

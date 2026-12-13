// enemies.js — the things that haunt the burnt bell-tower.
// Each enemy has a small move set; the combat engine rolls its next move
// and shows it as an intent above its head, so every hit is telegraphed.
//
// Move kinds: attack {dmg, hits}, block {v}, buff {str}, guard {v, str},
// curse {weak|vuln|burn} applied to the player, drain {dmg, heal}.

const E = (id, name, hp, art, tier, moves) => ({ id, name, hp, art, tier, moves });
const M = (kind, weight, extra = {}) => ({ kind, weight, ...extra });

export const ENEMIES = [
  E('ember-imp', 'Ember Imp', [24, 30], 'imp', 1, [
    M('attack', 3, { dmg: 5 }),
    M('attack', 1, { dmg: 3, hits: 2 }),
    M('curse', 1, { weak: 1 }),
  ]),
  E('soot-archer', 'Soot Archer', [22, 28], 'archer', 1, [
    M('attack', 3, { dmg: 6 }),
    M('attack', 1, { dmg: 9 }),
    M('block', 1, { v: 6 }),
  ]),
  E('cinder-hound', 'Cinder Hound', [28, 36], 'hound', 1, [
    M('attack', 2, { dmg: 4, hits: 2 }),
    M('attack', 2, { dmg: 8 }),
    M('buff', 1, { str: 2 }),
  ]),
  E('bell-wraith', 'Bell Wraith', [34, 42], 'wraith', 2, [
    M('attack', 2, { dmg: 9 }),
    M('curse', 2, { vuln: 1 }),
    M('drain', 1, { dmg: 6, heal: 6 }),
  ]),
  E('ash-golem', 'Ash Golem', [48, 58], 'golem', 2, [
    M('attack', 2, { dmg: 12 }),
    M('guard', 2, { v: 10, str: 1 }),
    M('attack', 1, { dmg: 7, hits: 2 }),
  ]),
  E('mirror-moth', 'Mirror Moth', [28, 36], 'moth', 2, [
    M('curse', 2, { weak: 2 }),
    M('attack', 2, { dmg: 8 }),
    M('block', 1, { v: 9 }),
  ]),
  E('kiln-brute', 'Kiln Brute', [54, 66], 'brute', 2, [
    M('attack', 3, { dmg: 14 }),
    M('buff', 1, { str: 3 }),
    M('attack', 1, { dmg: 6, hits: 3 }),
  ]),
  E('grave-bell', 'Grave Bell', [40, 48], 'gravebell', 3, [
    M('attack', 2, { dmg: 10 }),
    M('curse', 2, { burn: 3 }),
    M('guard', 1, { v: 8, str: 2 }),
  ]),
  E('choir-of-ash', 'Choir of Ash', [44, 54], 'choir', 3, [
    M('attack', 2, { dmg: 6, hits: 2 }),
    M('curse', 1, { vuln: 2 }),
    M('drain', 1, { dmg: 8, heal: 8 }),
  ]),
  E('foundry-knight', 'Foundry Knight', [58, 72], 'knight', 3, [
    M('attack', 2, { dmg: 15 }),
    M('guard', 2, { v: 14, str: 1 }),
    M('attack', 1, { dmg: 9, hits: 2 }),
  ]),
];

export const ELITES = [
  E('twin-founder', 'Twin Founder', [82, 92], 'founder', 4, [
    M('attack', 2, { dmg: 11, hits: 2 }),
    M('buff', 1, { str: 3 }),
    M('guard', 1, { v: 16, str: 1 }),
    M('attack', 1, { dmg: 19 }),
  ]),
  E('widow-of-bells', 'Widow of Bells', [76, 88], 'widow', 4, [
    M('curse', 2, { vuln: 2 }),
    M('attack', 2, { dmg: 13 }),
    M('drain', 1, { dmg: 10, heal: 12 }),
    M('attack', 1, { dmg: 7, hits: 3 }),
  ]),
];

export const BOSS = E('hollow-bellkeeper', 'The Hollow Bellkeeper', [168, 168], 'bellkeeper', 5, [
  M('attack', 2, { dmg: 15 }),
  M('attack', 1, { dmg: 8, hits: 3 }),
  M('curse', 1, { weak: 2 }),
  M('guard', 1, { v: 20, str: 2 }),
  M('attack', 1, { dmg: 22 }),
]);

export const ENEMY_BY_ID = Object.fromEntries(
  [...ENEMIES, ...ELITES, BOSS].map((e) => [e.id, e]),
);

// Which enemies can appear on a floor: early floors stay gentle.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return [BOSS.id];
  if (kind === 'elite') return [rng.pick(ELITES).id];
  const tierCap = floor <= 4 ? 1 : floor <= 9 ? 2 : 3;
  const pool = ENEMIES.filter((e) => e.tier <= tierCap);
  const count = floor <= 3 ? 1
    : floor <= 7 ? rng.weighted([[1, 5], [2, 5]])
    : rng.weighted([[1, 3], [2, 6], [3, 1]]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool).id);
  // Three of the same brute is a wall, not a fight: cap duplicates at two.
  if (group.length === 3 && group[0] === group[1] && group[1] === group[2]) {
    group[2] = rng.pick(pool.filter((e) => e.id !== group[0])).id;
  }
  return group;
}

// Roll an enemy's next move. Avoids repeating a buff twice in a row.
export function rollMove(rng, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  let moves = def.moves;
  if (enemy.lastMove && (enemy.lastMove.kind === 'buff' || enemy.lastMove.kind === 'guard')) {
    const filtered = moves.filter((m) => m.kind !== enemy.lastMove.kind);
    if (filtered.length) moves = filtered;
  }
  // The Bellkeeper tolls harder once cracked below half health.
  if (enemy.defId === BOSS.id && enemy.hp <= enemy.maxHp / 2 && !enemy.enraged) {
    enemy.enraged = true;
    return { kind: 'buff', str: 3, weight: 1 };
  }
  return rng.weighted(moves.map((m) => [m, m.weight]));
}

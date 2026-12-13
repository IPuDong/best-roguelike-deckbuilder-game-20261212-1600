// cards.js — every card the Ashwarden can carry up the tower.
// A card is plain data: cost, type, rarity, target, and a list of effects
// the combat engine interprets. `up` is the upgraded version rest sites forge.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// Effect kinds the engine understands:
//   dmg / dmgAll      damage to one enemy / every enemy (hits = repeat)
//   block             gain block
//   draw              draw cards
//   energy            gain energy this turn
//   vuln / vulnAll    Vulnerable: takes +50% attack damage
//   weak / weakAll    Weak: deals -25% attack damage
//   burn / burnAll    Burn: loses that much HP at the start of its turn
//   strength          +Strength for the rest of the combat
//   heal              restore HP
//   loseHp            pay HP as part of the card's price
//   power             a lasting combat-long effect, by id
// Keywords: exhaust (gone for the combat), retain (stays in hand),
// ethereal (exhausts if still in hand at end of turn).

const C = (id, name, cost, type, rarity, target, art, text, fx, up, kw = []) =>
  ({ id, name, cost, type, rarity, target, art, text, fx, up, kw });

export const CARDS = [
  // ---- starter cards -------------------------------------------------
  C('cinder-jab', 'Cinder Jab', 1, 'attack', 'starter', 'enemy', 'flame',
    'Deal 6 damage.',
    [{ k: 'dmg', v: 6 }],
    { text: 'Deal 9 damage.', fx: [{ k: 'dmg', v: 9 }] }),
  C('ash-guard', 'Ash Guard', 1, 'skill', 'starter', 'self', 'shield',
    'Gain 6 Block.',
    [{ k: 'block', v: 6 }],
    { text: 'Gain 9 Block.', fx: [{ k: 'block', v: 9 }] }),
  C('ninth-toll', "Bellringer's Toll", 1, 'attack', 'starter', 'enemy', 'bell',
    'Deal 7 damage. Gain 4 Block.',
    [{ k: 'dmg', v: 7 }, { k: 'block', v: 4 }],
    { text: 'Deal 10 damage. Gain 6 Block.', fx: [{ k: 'dmg', v: 10 }, { k: 'block', v: 6 }] }),

  // ---- common attacks ------------------------------------------------
  C('ember-slash', 'Ember Slash', 1, 'attack', 'common', 'enemy', 'sword',
    'Deal 8 damage.',
    [{ k: 'dmg', v: 8 }],
    { text: 'Deal 11 damage.', fx: [{ k: 'dmg', v: 11 }] }),
  C('twin-sparks', 'Twin Sparks', 1, 'attack', 'common', 'enemy', 'sparks',
    'Deal 4 damage twice.',
    [{ k: 'dmg', v: 4, hits: 2 }],
    { text: 'Deal 5 damage twice.', fx: [{ k: 'dmg', v: 5, hits: 2 }] }),
  C('soot-lash', 'Soot Lash', 0, 'attack', 'common', 'enemy', 'lash',
    'Deal 4 damage.',
    [{ k: 'dmg', v: 4 }],
    { text: 'Deal 6 damage.', fx: [{ k: 'dmg', v: 6 }] }),
  C('kiln-hammer', 'Kiln Hammer', 2, 'attack', 'common', 'enemy', 'hammer',
    'Deal 14 damage.',
    [{ k: 'dmg', v: 14 }],
    { text: 'Deal 18 damage.', fx: [{ k: 'dmg', v: 18 }] }),
  C('ash-sweep', 'Ash Sweep', 1, 'attack', 'common', 'all', 'sweep',
    'Deal 5 damage to ALL enemies.',
    [{ k: 'dmgAll', v: 5 }],
    { text: 'Deal 7 damage to ALL enemies.', fx: [{ k: 'dmgAll', v: 7 }] }),
  C('brand', 'Brand', 1, 'attack', 'common', 'enemy', 'brand',
    'Deal 5 damage. Apply 2 Burn.',
    [{ k: 'dmg', v: 5 }, { k: 'burn', v: 2 }],
    { text: 'Deal 7 damage. Apply 3 Burn.', fx: [{ k: 'dmg', v: 7 }, { k: 'burn', v: 3 }] }),
  C('crack-the-bell', 'Crack the Bell', 1, 'attack', 'common', 'enemy', 'crack',
    'Deal 6 damage. Apply 1 Vulnerable.',
    [{ k: 'dmg', v: 6 }, { k: 'vuln', v: 1 }],
    { text: 'Deal 8 damage. Apply 2 Vulnerable.', fx: [{ k: 'dmg', v: 8 }, { k: 'vuln', v: 2 }] }),
  C('muffle', 'Muffle', 1, 'attack', 'common', 'enemy', 'muffle',
    'Deal 5 damage. Apply 1 Weak.',
    [{ k: 'dmg', v: 5 }, { k: 'weak', v: 1 }],
    { text: 'Deal 7 damage. Apply 2 Weak.', fx: [{ k: 'dmg', v: 7 }, { k: 'weak', v: 2 }] }),

  // ---- common skills -------------------------------------------------
  C('iron-ashes', 'Iron Ashes', 1, 'skill', 'common', 'self', 'shield',
    'Gain 8 Block.',
    [{ k: 'block', v: 8 }],
    { text: 'Gain 11 Block.', fx: [{ k: 'block', v: 11 }] }),
  C('deep-breath', 'Deep Breath', 0, 'skill', 'common', 'self', 'breath',
    'Draw 1 card.',
    [{ k: 'draw', v: 1 }],
    { text: 'Draw 2 cards.', fx: [{ k: 'draw', v: 2 }] }),
  C('stoke', 'Stoke the Coals', 0, 'skill', 'common', 'self', 'coal',
    'Gain 1 Energy. Exhaust.',
    [{ k: 'energy', v: 1 }],
    { text: 'Gain 2 Energy. Exhaust.', fx: [{ k: 'energy', v: 2 }] },
    ['exhaust']),
  C('ward-of-soot', 'Ward of Soot', 1, 'skill', 'common', 'self', 'ward',
    'Gain 6 Block. Draw 1 card.',
    [{ k: 'block', v: 6 }, { k: 'draw', v: 1 }],
    { text: 'Gain 9 Block. Draw 1 card.', fx: [{ k: 'block', v: 9 }, { k: 'draw', v: 1 }] }),
  C('oil-and-rag', 'Oil and Rag', 1, 'skill', 'common', 'enemy', 'oil',
    'Apply 4 Burn.',
    [{ k: 'burn', v: 4 }],
    { text: 'Apply 6 Burn.', fx: [{ k: 'burn', v: 6 }] }),
  C('dampen', 'Dampen', 1, 'skill', 'common', 'all', 'dampen',
    'Apply 1 Weak to ALL enemies.',
    [{ k: 'weakAll', v: 1 }],
    { text: 'Apply 2 Weak to ALL enemies.', fx: [{ k: 'weakAll', v: 2 }] }),

  // ---- uncommon ------------------------------------------------------
  C('foundry-blow', 'Foundry Blow', 2, 'attack', 'uncommon', 'enemy', 'anvil',
    'Deal 11 damage. Gain 6 Block.',
    [{ k: 'dmg', v: 11 }, { k: 'block', v: 6 }],
    { text: 'Deal 14 damage. Gain 8 Block.', fx: [{ k: 'dmg', v: 14 }, { k: 'block', v: 8 }] }),
  C('ember-rain', 'Ember Rain', 2, 'attack', 'uncommon', 'all', 'rain',
    'Deal 8 damage to ALL enemies. Apply 1 Burn to ALL.',
    [{ k: 'dmgAll', v: 8 }, { k: 'burnAll', v: 1 }],
    { text: 'Deal 10 damage to ALL enemies. Apply 2 Burn to ALL.', fx: [{ k: 'dmgAll', v: 10 }, { k: 'burnAll', v: 2 }] }),
  C('triple-peal', 'Triple Peal', 1, 'attack', 'uncommon', 'enemy', 'peal',
    'Deal 3 damage 3 times.',
    [{ k: 'dmg', v: 3, hits: 3 }],
    { text: 'Deal 4 damage 3 times.', fx: [{ k: 'dmg', v: 4, hits: 3 }] }),
  C('blood-bell', 'Blood Bell', 0, 'attack', 'uncommon', 'enemy', 'bloodbell',
    'Lose 3 HP. Deal 12 damage.',
    [{ k: 'loseHp', v: 3 }, { k: 'dmg', v: 12 }],
    { text: 'Lose 3 HP. Deal 16 damage.', fx: [{ k: 'loseHp', v: 3 }, { k: 'dmg', v: 16 }] }),
  C('shatter-guard', 'Shatter Guard', 1, 'skill', 'uncommon', 'enemy', 'shatter',
    'Apply 2 Vulnerable. Draw 1 card.',
    [{ k: 'vuln', v: 2 }, { k: 'draw', v: 1 }],
    { text: 'Apply 3 Vulnerable. Draw 1 card.', fx: [{ k: 'vuln', v: 3 }, { k: 'draw', v: 1 }] }),
  C('second-wind-card', 'Second Wind', 1, 'skill', 'uncommon', 'self', 'wind',
    'Heal 4 HP. Gain 5 Block. Exhaust.',
    [{ k: 'heal', v: 4 }, { k: 'block', v: 5 }],
    { text: 'Heal 6 HP. Gain 7 Block. Exhaust.', fx: [{ k: 'heal', v: 6 }, { k: 'block', v: 7 }] },
    ['exhaust']),
  C('bellows', 'Bellows', 1, 'skill', 'uncommon', 'self', 'bellows',
    'Gain 2 Energy. Draw 1 card. Exhaust.',
    [{ k: 'energy', v: 2 }, { k: 'draw', v: 1 }],
    { cost: 0, text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: [{ k: 'energy', v: 2 }, { k: 'draw', v: 1 }] },
    ['exhaust']),
  C('ashen-veil', 'Ashen Veil', 1, 'power', 'uncommon', 'self', 'veil',
    'At the start of your turn, gain 3 Block.',
    [{ k: 'power', id: 'ashVeil', v: 3 }],
    { text: 'At the start of your turn, gain 5 Block.', fx: [{ k: 'power', id: 'ashVeil', v: 5 }] }),
  C('kindling-heart', 'Kindling Heart', 1, 'power', 'uncommon', 'self', 'heart',
    'At the start of your turn, draw 1 extra card.',
    [{ k: 'power', id: 'kindling', v: 1 }],
    { cost: 0, text: 'At the start of your turn, draw 1 extra card.', fx: [{ k: 'power', id: 'kindling', v: 1 }] }),
  C('ember-might', 'Ember Might', 1, 'skill', 'uncommon', 'self', 'might',
    'Gain 2 Strength. Exhaust.',
    [{ k: 'strength', v: 2 }],
    { text: 'Gain 3 Strength. Exhaust.', fx: [{ k: 'strength', v: 3 }] },
    ['exhaust']),
  C('patient-warden', 'Patient Warden', 1, 'skill', 'uncommon', 'self', 'warden',
    'Retain. Gain 10 Block.',
    [{ k: 'block', v: 10 }],
    { text: 'Retain. Gain 14 Block.', fx: [{ k: 'block', v: 14 }] },
    ['retain']),

  // ---- rare ----------------------------------------------------------
  C('ninth-bell-falls', 'The Ninth Bell Falls', 3, 'attack', 'rare', 'all', 'bigbell',
    'Deal 18 damage to ALL enemies. Apply 2 Vulnerable to ALL.',
    [{ k: 'dmgAll', v: 18 }, { k: 'vulnAll', v: 2 }],
    { text: 'Deal 24 damage to ALL enemies. Apply 2 Vulnerable to ALL.', fx: [{ k: 'dmgAll', v: 24 }, { k: 'vulnAll', v: 2 }] }),
  C('execution-peal', 'Execution Peal', 2, 'attack', 'rare', 'enemy', 'execution',
    'Deal 20 damage. If the enemy is Vulnerable, deal 10 more.',
    [{ k: 'dmg', v: 20 }, { k: 'dmgIfVuln', v: 10 }],
    { text: 'Deal 26 damage. If the enemy is Vulnerable, deal 12 more.', fx: [{ k: 'dmg', v: 26 }, { k: 'dmgIfVuln', v: 12 }] }),
  C('phoenix-hour', 'Phoenix Hour', 2, 'skill', 'rare', 'self', 'phoenix',
    'Heal 10 HP. Gain 8 Block. Exhaust.',
    [{ k: 'heal', v: 10 }, { k: 'block', v: 8 }],
    { text: 'Heal 14 HP. Gain 10 Block. Exhaust.', fx: [{ k: 'heal', v: 14 }, { k: 'block', v: 10 }] },
    ['exhaust']),
  C('tolling-dark', 'Tolling Dark', 2, 'power', 'rare', 'self', 'darkbell',
    'At the start of your turn, deal 4 damage to ALL enemies.',
    [{ k: 'power', id: 'tollingDark', v: 4 }],
    { text: 'At the start of your turn, deal 6 damage to ALL enemies.', fx: [{ k: 'power', id: 'tollingDark', v: 6 }] }),
  C('heart-of-the-forge', 'Heart of the Forge', 2, 'power', 'rare', 'self', 'forge',
    'At the start of your turn, gain 1 Strength.',
    [{ k: 'power', id: 'forgeHeart', v: 1 }],
    { cost: 1, text: 'At the start of your turn, gain 1 Strength.', fx: [{ k: 'power', id: 'forgeHeart', v: 1 }] }),
  C('rekindle', 'Rekindle', 1, 'skill', 'rare', 'self', 'rekindle',
    'Gain 1 Energy. Draw 3 cards. Exhaust.',
    [{ k: 'energy', v: 1 }, { k: 'draw', v: 3 }],
    { text: 'Gain 2 Energy. Draw 3 cards. Exhaust.', fx: [{ k: 'energy', v: 2 }, { k: 'draw', v: 3 }] },
    ['exhaust']),
  C('cathedral-wall', 'Cathedral Wall', 2, 'skill', 'rare', 'self', 'wall',
    'Gain 18 Block.',
    [{ k: 'block', v: 18 }],
    { text: 'Gain 24 Block.', fx: [{ k: 'block', v: 24 }] }),
  C('wildfire', 'Wildfire', 2, 'attack', 'rare', 'all', 'wildfire',
    'Apply 5 Burn to ALL enemies.',
    [{ k: 'burnAll', v: 5 }],
    { text: 'Apply 7 Burn to ALL enemies.', fx: [{ k: 'burnAll', v: 7 }] }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A card instance in a deck: definition id + upgraded flag + unique uid.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, up: upgraded };
}

export function cardDef(instance) {
  return CARD_BY_ID[instance.id];
}

// The effective face of a card instance (upgraded values when forged).
export function cardFace(instance) {
  const def = cardDef(instance);
  if (!instance.up) return def;
  return {
    ...def,
    name: def.name + '+',
    cost: def.up.cost ?? def.cost,
    text: def.up.text,
    fx: def.up.fx,
  };
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('cinder-jab'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('ash-guard'));
  deck.push(makeCard('ninth-toll'));
  return deck;
}

// Reward pool by rarity, for post-combat choices and the shop.
export function rewardPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity);
}

export function rollRewardCards(rng, count = 3) {
  const chosen = [];
  const used = new Set();
  let guard = 0;
  while (chosen.length < count && guard++ < 60) {
    const rarity = rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = rewardPool(rarity).filter((c) => !used.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    used.add(card.id);
    chosen.push(card.id);
  }
  return chosen;
}

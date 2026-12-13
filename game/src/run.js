// run.js — one climb of the tower: HP, gold, deck, relics, the map,
// and everything that happens between fights (rewards, rest, shop, events).

import { makeRng } from './rng.js';
import { starterDeck, rollRewardCards, CARD_BY_ID } from './cards.js';
import { rollRelic } from './relics.js';
import { generateMap } from './mapgen.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    elitesKilled: 0,
    battlesWon: 0,
    featherUsed: false,
    over: null, // 'win' | 'lose'
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'grave-coin') run.gold += 80;
}

// What a won fight pays out, by node kind.
export function combatRewards(run, nodeType) {
  const rng = run.rng;
  let gold = nodeType === 'elite' ? rng.int(40, 60) : rng.int(16, 30);
  if (hasRelic(run, 'soot-purse')) gold = Math.round(gold * 1.25);
  return {
    gold,
    cards: rollRewardCards(rng, 3),
    relic: nodeType === 'elite' ? rollRelic(rng, run.relics) : null,
  };
}

export function restHealAmount(run) {
  const base = Math.round(run.maxHp * 0.3);
  return base + (hasRelic(run, 'ashen-apple') ? 15 : 0);
}

// Shop stock: cards, relics and the card-removal service, priced by rarity.
export function shopStock(run) {
  const rng = run.rng;
  const discount = hasRelic(run, 'charred-map') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollRewardCards(rng, 4).map((id) => {
    const rarity = CARD_BY_ID[id].rarity;
    const base = rarity === 'rare' ? rng.int(140, 170) : rarity === 'uncommon' ? rng.int(70, 95) : rng.int(45, 65);
    return { id, price: price(base), sold: false };
  });
  const relics = [];
  const owned = run.relics.slice();
  for (let i = 0; i < 2; i++) {
    const id = rollRelic(rng, owned);
    if (id) {
      owned.push(id);
      relics.push({ id, price: price(rng.int(130, 170)), sold: false });
    }
  }
  return { cards, relics, removePrice: price(75), removeUsed: false };
}

// Text events: a small story, two doors. Effects are applied by name in
// applyEventChoice so the renderer stays a painter, not a rulebook.
export const EVENTS = [
  {
    id: 'weeping-bell',
    title: 'The Weeping Bell',
    body: 'A cracked bell weeps molten bronze into a stone cup. The metal hums with a note you almost remember. Drinking it would hurt. It might also teach your hands something.',
    choices: [
      { label: 'Drink the bronze', detail: 'Lose 8 HP. Upgrade a random card.', effect: 'drinkBronze' },
      { label: 'Fill your purse instead', detail: 'Gain 60 Gold.', effect: 'takeGold60' },
    ],
  },
  {
    id: 'ash-oracle',
    title: 'The Ash Oracle',
    body: 'A figure of packed ash sits cross-legged, dealing cards to no one. "One reading," it rasps. "The tower always collects."',
    choices: [
      { label: 'Take the reading', detail: 'Add a random Rare card. Lose 6 Max HP.', effect: 'oracleReading' },
      { label: 'Walk away', detail: 'Nothing happens.', effect: 'nothing' },
    ],
  },
  {
    id: 'foundry-shrine',
    title: 'Shrine of the Founders',
    body: 'Two bronze founders kneel before an empty mould shaped like a heart. An inscription: WHAT YOU GIVE, THE TOWER RETURNS WARMER.',
    choices: [
      { label: 'Offer 50 Gold', detail: 'Gain a random Relic.', effect: 'offerGold' },
      { label: 'Rest in the warmth', detail: 'Heal 18 HP.', effect: 'heal18' },
    ],
  },
  {
    id: 'moth-market',
    title: 'The Moth Market',
    body: 'Mirror moths crowd a stall of stolen memories, each in a glass jar. They will trade one of yours for something shinier. Their wings show your face, older.',
    choices: [
      { label: 'Trade a memory', detail: 'Remove a random card. Gain 90 Gold.', effect: 'tradeMemory' },
      { label: 'Buy a jar', detail: 'Pay 40 Gold. Add a random Uncommon card.', effect: 'buyJar' },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

// Apply an event choice; returns a line of outcome text for the screen.
export function applyEventChoice(run, effect) {
  const rng = run.rng;
  switch (effect) {
    case 'drinkBronze': {
      run.hp = Math.max(1, run.hp - 8);
      const upgradable = run.deck.filter((c) => !c.up);
      if (upgradable.length) {
        const card = rng.pick(upgradable);
        card.up = true;
        return `The bronze burns going down. ${CARD_BY_ID[card.id].name} rings truer now.`;
      }
      return 'The bronze burns going down. Nothing else changes.';
    }
    case 'takeGold60':
      run.gold += 60;
      return 'You sell the bronze to a soot merchant below. 60 Gold.';
    case 'oracleReading': {
      run.maxHp = Math.max(20, run.maxHp - 6);
      run.hp = Math.min(run.hp, run.maxHp);
      const rares = Object.values(CARD_BY_ID).filter((c) => c.rarity === 'rare');
      const card = rng.pick(rares);
      run.deck.push({ uid: 100000 + Math.floor(rng.next() * 100000), id: card.id, up: false });
      return `The ash deals you ${card.name}. The tower keeps a little of you.`;
    }
    case 'offerGold': {
      if (run.gold < 50) return 'Your purse is too light. The founders do not look up.';
      run.gold -= 50;
      const relic = rollRelic(rng, run.relics);
      if (relic) {
        gainRelic(run, relic);
        return 'The mould fills, cools, and opens. A relic, still warm.';
      }
      return 'The mould fills with plain bronze. Nothing more.';
    }
    case 'heal18':
      run.hp = Math.min(run.maxHp, run.hp + 18);
      return 'You sleep against warm bronze and wake steadier.';
    case 'tradeMemory': {
      if (run.deck.length > 5) {
        const idx = Math.floor(rng.next() * run.deck.length);
        const [gone] = run.deck.splice(idx, 1);
        run.gold += 90;
        return `You forget ${CARD_BY_ID[gone.id].name} entirely. The moths pay well.`;
      }
      return 'The moths shake their wings: too little left to take.';
    }
    case 'buyJar': {
      if (run.gold < 40) return 'The moths want 40 Gold. You do not have it.';
      run.gold -= 40;
      const uncommons = Object.values(CARD_BY_ID).filter((c) => c.rarity === 'uncommon');
      const card = rng.pick(uncommons);
      run.deck.push({ uid: 200000 + Math.floor(rng.next() * 100000), id: card.id, up: false });
      return `The jar opens on a memory of ${card.name}. It is yours now.`;
    }
    default:
      return 'You climb on.';
  }
}

// Final score, shown on the victory and death screens.
export function runScore(run) {
  const parts = {
    floors: run.floor * 40,
    battles: run.battlesWon * 25,
    elites: run.elitesKilled * 120,
    boss: run.over === 'win' ? 500 : 0,
    health: Math.max(0, run.hp) * 4,
    gold: run.gold,
    deck: run.deck.length * 6,
    relics: run.relics.length * 45,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { parts, total };
}

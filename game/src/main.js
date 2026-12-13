// main.js — boot and stage direction. Holds the screen state, routes
// clicks and keys to the engine, and paints through render.js.
// Also carries the ?shot= screenshot setups and the ?autotest=1 driver.

import { newRun, combatRewards, restHealAmount, shopStock, rollEvent, applyEventChoice, gainRelic, runScore } from './run.js';
import { Combat, setCombatSpeed, sleep } from './combat.js';
import { encounterFor } from './enemies.js';
import { rollRelic } from './relics.js';
import { reachableNodes } from './mapgen.js';
import { makeCard, cardFace } from './cards.js';
import { randomSeed } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';
import * as view from './render.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const AUTOTEST = params.has('autotest');
const SHOT = params.get('shot');
if (AUTOTEST) setCombatSpeed(0);

const game = {
  screen: 'title',
  seed: Number(params.get('seed')) || randomSeed(),
  run: null,
  combat: null,
  nodeType: null,
  reward: null,
  stock: null,
  event: null,
  eventOutcome: null,
  treasureRelic: null,
  overlay: null,
  ui: { selectedUid: null, targeting: false },
};

// ---- painting ---------------------------------------------------------

function paint() {
  let html = '';
  const run = game.run;
  if (game.screen !== 'title' && run) html += view.topBar(run, isMuted());
  switch (game.screen) {
    case 'title': html += view.titleScreen(game.seed); break;
    case 'map': html += view.mapScreen(run, reachableNodes(run.map, run.currentNodeId).map((n) => n.id)); break;
    case 'combat': html += view.combatScreen(run, game.combat, game.ui); break;
    case 'reward': html += view.rewardScreen(run, game.reward, game.nodeType); break;
    case 'rest': html += view.restScreen(run, restHealAmount(run)); break;
    case 'forge': html += view.forgeScreen(run); break;
    case 'shop': html += view.shopScreen(run, game.stock); break;
    case 'remove': html += view.removeScreen(run); break;
    case 'event': html += view.eventScreen(run, game.event, game.eventOutcome); break;
    case 'treasure': html += view.treasureScreen(run, game.treasureRelic); break;
    case 'end': html += view.endScreen(run, runScore(run)); break;
  }
  if (game.overlay) html += game.overlay;
  html += '<div id="float-layer"></div><div id="banner"></div>';
  stage.innerHTML = html;
  sprinkleEmbers();
}

function sprinkleEmbers() {
  const layer = document.createElement('div');
  layer.className = 'embers';
  for (let i = 0; i < 26; i++) {
    const dot = document.createElement('span');
    dot.style.left = `${(i * 173) % 1280}px`;
    dot.style.animationDelay = `${(i % 9) * 0.9}s`;
    dot.style.animationDuration = `${6 + (i % 5)}s`;
    layer.appendChild(dot);
  }
  stage.appendChild(layer);
}

function floatText(target, text, cls) {
  const layer = document.getElementById('float-layer');
  if (!layer) return;
  const anchor = target === 'player'
    ? stage.querySelector('[data-player]')
    : stage.querySelector(`[data-enemy="${target}"] .enemy-art`);
  const el = document.createElement('div');
  el.className = `float-text ${cls || ''}`;
  el.textContent = text;
  if (anchor) {
    const stageRect = stage.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    el.style.left = `${(rect.left - stageRect.left) / scale + rect.width / scale / 2}px`;
    el.style.top = `${(rect.top - stageRect.top) / scale + 6}px`;
  } else {
    el.style.left = '640px';
    el.style.top = '200px';
  }
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function showBanner(text) {
  const banner = document.getElementById('banner');
  if (!banner) return;
  banner.textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
}

// ---- run flow ---------------------------------------------------------

function startRun(seed) {
  game.run = newRun(seed);
  game.combat = null;
  game.overlay = null;
  game.screen = 'map';
  sfx.bell();
  paint();
}

async function enterNode(nodeId) {
  const run = game.run;
  const node = run.map.byId[nodeId];
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  game.nodeType = node.type;
  sfx.click();
  switch (node.type) {
    case 'battle':
    case 'elite':
    case 'boss':
      await startCombat(encounterFor(run.rng, node.floor, node.type));
      break;
    case 'rest':
      game.screen = 'rest';
      paint();
      break;
    case 'shop':
      game.stock = shopStock(run);
      game.screen = 'shop';
      paint();
      break;
    case 'event':
      game.event = rollEvent(run);
      game.eventOutcome = null;
      game.screen = 'event';
      paint();
      break;
    case 'treasure':
      game.treasureRelic = rollRelic(run.rng, run.relics);
      if (game.treasureRelic) gainRelic(run, game.treasureRelic);
      game.screen = 'treasure';
      sfx.coin();
      paint();
      break;
  }
}

async function startCombat(enemyIds) {
  const run = game.run;
  game.ui = { selectedUid: null, targeting: false };
  game.combat = new Combat(run, enemyIds, {
    state: () => { if (game.screen === 'combat') paint(); },
    float: ({ target, text, cls }) => floatText(target, text, cls),
    banner: ({ text }) => showBanner(text),
    hit: ({ target }) => {
      const el = target === 'player'
        ? stage.querySelector('.player-art')
        : stage.querySelector(`[data-enemy="${target}"] .enemy-art`);
      if (el) {
        el.classList.remove('shake');
        void el.offsetWidth;
        el.classList.add('shake');
      }
      sfx.hit();
    },
    die: () => sfx.death(),
    cardPlayed: ({ face }) => {
      if (face.type === 'power') sfx.power();
      else if (face.type === 'attack') sfx.card();
      else sfx.block();
    },
    enemyAct: () => {},
    end: async ({ result }) => {
      await sleep(AUTOTEST ? 0 : 900);
      finishCombat(result);
    },
  });
  game.screen = 'combat';
  paint();
  await game.combat.start();
}

function finishCombat(result) {
  const run = game.run;
  if (result === 'lose') {
    run.over = 'lose';
    game.screen = 'end';
    sfx.defeat();
    paint();
    return;
  }
  run.battlesWon += 1;
  if (game.nodeType === 'elite') run.elitesKilled += 1;
  if (run.relics.includes('bronze-lung')) {
    run.hp = Math.min(run.maxHp, run.hp + 3);
  }
  if (game.nodeType === 'boss') {
    run.over = 'win';
    game.screen = 'end';
    sfx.victory();
    paint();
    return;
  }
  game.reward = combatRewards(run, game.nodeType);
  run.gold += game.reward.gold;
  if (game.reward.relic) gainRelic(run, game.reward.relic);
  game.screen = 'reward';
  sfx.coin();
  paint();
}

function backToMap() {
  game.screen = 'map';
  game.overlay = null;
  paint();
}

// ---- input ------------------------------------------------------------

async function tryPlayCard(uid) {
  const combat = game.combat;
  if (!combat || combat.busy || combat.over) return;
  const instance = combat.hand.find((c) => c.uid === uid);
  if (!instance || !combat.canPlay(instance)) {
    showBanner('Not enough Energy');
    return;
  }
  if (combat.needsTarget(instance) && combat.livingEnemies().length > 1) {
    game.ui.selectedUid = uid;
    game.ui.targeting = true;
    sfx.click();
    paint();
    return;
  }
  game.ui.selectedUid = null;
  game.ui.targeting = false;
  await combat.playCard(instance, combat.livingEnemies()[0]?.uid);
}

stage.addEventListener('click', async (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const run = game.run;
  switch (action) {
    case 'new-run':
      game.seed = AUTOTEST || SHOT ? game.seed : randomSeed();
      startRun(game.seed);
      break;
    case 'toggle-mute':
      setMuted(!isMuted());
      paint();
      break;
    case 'view-deck':
      game.overlay = view.deckOverlay('Your Deck', run.deck);
      paint();
      break;
    case 'view-draw':
      if (game.combat) { game.overlay = view.deckOverlay('Draw Pile', game.combat.drawPile); paint(); }
      break;
    case 'view-discard':
      if (game.combat) { game.overlay = view.deckOverlay('Discard Pile', game.combat.discardPile); paint(); }
      break;
    case 'close-overlay':
      if (event.target.closest('[data-stop]') && !event.target.closest('button')) return;
      game.overlay = null;
      paint();
      break;
    case 'enter-node':
      await enterNode(el.dataset.node);
      break;
    case 'play-card':
      await tryPlayCard(Number(el.dataset.uid));
      break;
    case 'target-enemy': {
      const uid = game.ui.selectedUid;
      game.ui.selectedUid = null;
      game.ui.targeting = false;
      const instance = game.combat.hand.find((c) => c.uid === uid);
      if (instance) await game.combat.playCard(instance, Number(el.dataset.uid));
      break;
    }
    case 'end-turn':
      game.ui.selectedUid = null;
      game.ui.targeting = false;
      await game.combat.endTurn();
      break;
    case 'take-card':
      run.deck.push(makeCard(el.dataset.uid));
      sfx.card();
      backToMap();
      break;
    case 'skip-card':
      backToMap();
      break;
    case 'rest-heal':
      run.hp = Math.min(run.maxHp, run.hp + restHealAmount(run));
      sfx.heal();
      backToMap();
      break;
    case 'rest-forge':
      game.screen = 'forge';
      paint();
      break;
    case 'back-to-rest':
      game.screen = 'rest';
      paint();
      break;
    case 'forge-card': {
      const card = run.deck.find((c) => c.uid === Number(el.dataset.uid));
      if (card) card.up = true;
      sfx.power();
      backToMap();
      break;
    }
    case 'buy-card': {
      const item = game.stock.cards[Number(el.dataset.index)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(makeCard(item.id));
        sfx.coin();
        paint();
      }
      break;
    }
    case 'buy-relic': {
      const item = game.stock.relics[Number(el.dataset.index)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        gainRelic(run, item.id);
        sfx.coin();
        paint();
      }
      break;
    }
    case 'shop-remove':
      game.screen = 'remove';
      paint();
      break;
    case 'back-to-shop':
      game.screen = 'shop';
      paint();
      break;
    case 'remove-card': {
      const idx = run.deck.findIndex((c) => c.uid === Number(el.dataset.uid));
      if (idx >= 0 && run.gold >= game.stock.removePrice) {
        run.gold -= game.stock.removePrice;
        game.stock.removeUsed = true;
        run.deck.splice(idx, 1);
        sfx.card();
      }
      game.screen = 'shop';
      paint();
      break;
    }
    case 'leave-shop':
    case 'leave-event':
    case 'leave-treasure':
      backToMap();
      break;
    case 'event-choice': {
      const choice = game.event.choices[Number(el.dataset.index)];
      game.eventOutcome = applyEventChoice(run, choice.effect);
      if (run.hp <= 0) run.hp = 1;
      sfx.bell();
      paint();
      break;
    }
  }
});

document.addEventListener('keydown', async (event) => {
  if (game.screen !== 'combat' || !game.combat) return;
  if (event.key === 'Escape') {
    game.ui.selectedUid = null;
    game.ui.targeting = false;
    paint();
  } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    game.ui.selectedUid = null;
    game.ui.targeting = false;
    await game.combat.endTurn();
  } else if (/^[1-9]$/.test(event.key)) {
    const instance = game.combat.hand[Number(event.key) - 1];
    if (instance) await tryPlayCard(instance.uid);
  }
});

// Fit the 1280x720 stage into whatever window the player has.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---- screenshot setups --------------------------------------------------
// Deterministic mid-run states so the cover shows the whole game at once:
// hand, energy, intents, relics, piles — and the map that ends the run.

function setupShot(kind) {
  startRun(game.seed);
  const run = game.run;
  run.floor = 7;
  run.hp = 54;
  run.gold = 168;
  run.relics = ['cracked-clapper', 'ember-locket', 'warden-boots', 'soot-purse'];
  run.deck.push(
    makeCard('ember-rain'), makeCard('triple-peal', true), makeCard('ashen-veil'),
    makeCard('foundry-blow'), makeCard('shatter-guard'), makeCard('ember-might'),
  );
  // Mark a believable path up the map.
  let node = run.map.floors[0][1] || run.map.floors[0][0];
  for (let f = 0; f < 7 && node; f++) {
    node.visited = true;
    run.currentNodeId = node.id;
    const next = node.next.map((id) => run.map.byId[id]);
    node = next[Math.floor(next.length / 2)] || next[0];
  }

  if (kind === 'map') {
    game.screen = 'map';
    paint();
    return;
  }
  if (kind === 'reward') {
    game.nodeType = 'elite';
    game.reward = { gold: 47, cards: ['ninth-bell-falls', 'kindling-heart', 'execution-peal'], relic: 'bell-rope' };
    game.screen = 'reward';
    paint();
    return;
  }
  // combat / boss: build the fight, then dress it as mid-battle.
  const enemyIds = kind === 'boss' ? ['hollow-bellkeeper'] : ['bell-wraith', 'kiln-brute'];
  if (kind === 'boss') run.floor = 15;
  startCombat(enemyIds).then(() => {
    const combat = game.combat;
    combat.turn = 3;
    combat.player.block = 9;
    combat.player.energy = 2;
    combat.player.strength = 2;
    combat.player.powers = { ashVeil: 3 };
    combat.hand = [
      makeCard('triple-peal', true), makeCard('ash-guard'), makeCard('ember-rain'),
      makeCard('shatter-guard'), makeCard('cinder-jab'),
    ];
    combat.discardPile = [makeCard('cinder-jab'), makeCard('ash-guard'), makeCard('ninth-toll'), makeCard('cinder-jab')];
    if (combat.enemies[0]) {
      combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.62);
      combat.enemies[0].statuses.vuln = 2;
      combat.enemies[0].statuses.burn = 3;
      combat.enemies[0].intent = { kind: 'attack', dmg: kind === 'boss' ? 15 : 9, weight: 1 };
    }
    if (combat.enemies[1]) {
      combat.enemies[1].block = 8;
      combat.enemies[1].intent = { kind: 'buff', str: 3, weight: 1 };
    }
    paint();
  });
}

// ---- autotest -----------------------------------------------------------
// A greedy bot climbs the whole tower headlessly: if it can finish runs
// on several seeds with no errors, the loop is sound.

async function autotest() {
  const log = [];
  const say = (line) => { log.push(line); };
  try {
    startRun(game.seed);
    const run = game.run;
    say(`run started seed=${run.seed} deck=${run.deck.length}`);
    let guard = 0;
    while (!run.over && guard++ < 40) {
      const options = reachableNodes(run.map, run.currentNodeId);
      if (!options.length) { say('FAIL no reachable nodes'); break; }
      // Prefer rest when hurt, dodge elites while weak, else climb.
      const node = (run.hp < 48 && options.find((n) => n.type === 'rest'))
        || (run.hp >= 62 && run.floor >= 6 && options.find((n) => n.type === 'elite'))
        || options.find((n) => n.type === 'battle')
        || options.find((n) => n.type !== 'elite')
        || options[0];
      await enterNode(node.id);
      if (game.screen === 'combat') {
        await botFight(say);
        if (game.screen === 'reward') {
          const rank = { rare: 3, uncommon: 2, common: 1 };
          const best = game.reward.cards.slice().sort((a, b) =>
            (rank[cardFace({ id: b, up: false }).rarity] || 0) - (rank[cardFace({ id: a, up: false }).rarity] || 0))[0];
          // A bloated deck skips plain commons, like a player would.
          const bloated = run.deck.length >= 21
            && cardFace({ id: best, up: false }).rarity === 'common';
          if (best && !bloated) run.deck.push(makeCard(best));
          backToMap();
        }
      } else if (game.screen === 'rest') {
        // Healthy wardens forge instead of resting.
        const forgeable = run.deck.filter((c) => !c.up
          && cardFace(c).rarity !== 'starter')
          .sort((a, b) => cardFace(b).cost - cardFace(a).cost)[0];
        if (run.hp >= run.maxHp * 0.55 && forgeable) {
          forgeable.up = true;
          say(`  forged ${forgeable.id}`);
        } else {
          run.hp = Math.min(run.maxHp, run.hp + restHealAmount(run));
        }
        backToMap();
      } else if (game.screen === 'shop') {
        botShop(run, say);
        backToMap();
      } else if (game.screen === 'event') {
        game.eventOutcome = applyEventChoice(run, game.event.choices[1].effect);
        if (run.hp <= 0) run.hp = 1;
        backToMap();
      } else if (game.screen === 'treasure') {
        backToMap();
      }
      say(`floor ${run.floor} ${node.type} hp=${run.hp} gold=${run.gold} deck=${run.deck.length} screen=${game.screen}`);
    }
    say(`run over: ${run.over || 'unfinished'} floor=${run.floor} hp=${run.hp} score=${runScore(run).total}`);
    say(run.over ? 'AUTOTEST PASS' : 'AUTOTEST FAIL unfinished');
  } catch (err) {
    say(`AUTOTEST FAIL ${err && err.stack ? err.stack.split('\n')[0] : err}`);
  }
  document.title = log[log.length - 1];
  const pre = document.createElement('pre');
  pre.id = 'autotest-log';
  pre.textContent = log.join('\n');
  document.body.appendChild(pre);
}

// The bot shops like a cautious player: thin the starter cards first,
// then a relic or a strong card when the purse is heavy.
function botShop(run, say) {
  const stock = game.stock;
  let starterIdx = run.deck.findIndex((c) => c.id === 'cinder-jab');
  if (starterIdx < 0) starterIdx = run.deck.findIndex((c) => c.id === 'ash-guard');
  if (!stock.removeUsed && starterIdx >= 0 && run.gold >= stock.removePrice + 40) {
    run.gold -= stock.removePrice;
    stock.removeUsed = true;
    const [gone] = run.deck.splice(starterIdx, 1);
    say(`  shop removed ${gone.id} for ${stock.removePrice}`);
  }
  const relic = stock.relics.find((item) => !item.sold && run.gold >= item.price + 20);
  if (relic) {
    run.gold -= relic.price;
    relic.sold = true;
    gainRelic(run, relic.id);
    say(`  shop bought relic ${relic.id} for ${relic.price}`);
  }
  const rank = { rare: 3, uncommon: 2, common: 1 };
  const card = stock.cards
    .filter((item) => !item.sold && run.gold >= item.price
      && cardFace({ id: item.id, up: false }).rarity !== 'common')
    .sort((a, b) => (rank[cardFace({ id: b.id, up: false }).rarity] || 0)
      - (rank[cardFace({ id: a.id, up: false }).rarity] || 0))[0];
  if (card) {
    run.gold -= card.price;
    card.sold = true;
    run.deck.push(makeCard(card.id));
    say(`  shop bought ${card.id} for ${card.price}`);
  }
}

async function botFight(say) {
  const combat = game.combat;
  let turns = 0;
  while (!combat.over && turns++ < 60) {
    // Play every affordable card: powers and skills first, then attacks
    // at the weakest enemy, saving nothing.
    let played = true;
    let inner = 0;
    while (played && inner++ < 12 && !combat.over) {
      played = false;
      // Incoming damage this turn decides whether Block cards go first.
      const incoming = combat.livingEnemies().reduce((sum, e) => {
        const move = e.intent;
        if (!move) return sum;
        if (move.kind === 'attack') return sum + combat.intentDamage(e, move.dmg) * (move.hits || 1);
        if (move.kind === 'drain') return sum + combat.intentDamage(e, move.dmg);
        return sum;
      }, 0);
      const wantBlock = incoming > combat.player.block + 4;
      const sorted = combat.hand.slice().sort((a, b) => {
        const rank = (c) => {
          const face = cardFace(c);
          if (face.type === 'power') return 0;
          const givesBlock = face.fx.some((fx) => fx.k === 'block');
          if (wantBlock && givesBlock) return 1;
          if (face.type === 'attack') return 2;
          return 3;
        };
        return rank(a) - rank(b);
      });
      for (const instance of sorted) {
        if (!combat.canPlay(instance)) continue;
        const weakest = combat.livingEnemies().sort((a, b) => a.hp - b.hp)[0];
        await combat.playCard(instance, weakest ? weakest.uid : null);
        played = true;
        break;
      }
    }
    if (!combat.over) await combat.endTurn();
  }
  say(`  fight done in ${turns} turns: ${combat.over} hp=${combat.player.hp}`);
  // finishCombat runs from the end hook after a tick; wait for the screen.
  for (let i = 0; i < 50 && game.screen === 'combat'; i++) await sleep(10);
}

// ---- boot ---------------------------------------------------------------

if (SHOT) {
  setupShot(SHOT);
} else if (AUTOTEST) {
  autotest();
} else {
  paint();
}

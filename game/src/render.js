// render.js — painting the tower. Every screen is an HTML string built
// from game state; main.js swaps them into the stage and wires the clicks.
// Nothing here decides rules: it only shows what combat.js and run.js say.

import { icon, creatureArt, backdropSvg } from './art.js';
import { cardFace, CARD_BY_ID } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_INFO, FLOORS } from './mapgen.js';

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// ---- shared pieces ----------------------------------------------------

export function topBar(run, muted) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon, 20)}</span>`;
  }).join('');
  const hpPct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
  return `<header class="topbar">
    <div class="tb-group">
      <span class="tb-hp">${icon('heart', 20)} ${run.hp}/${run.maxHp}</span>
      <span class="hp-bar"><span style="width:${hpPct}%"></span></span>
      <span class="tb-gold">${icon('coin', 20)} ${run.gold}</span>
      <span class="tb-floor">${icon('bell', 20)} Floor ${Math.max(1, run.floor)}/${FLOORS}</span>
    </div>
    <div class="tb-relics">${relics || '<span class="tb-dim">No relics yet</span>'}</div>
    <div class="tb-group">
      <button class="tb-btn" data-action="view-deck">${icon('deck', 20)} Deck ${run.deck.length}</button>
      <span class="tb-seed">Seed ${run.seed}</span>
      <button class="tb-btn" data-action="toggle-mute">${muted ? 'Sound off' : 'Sound on'}</button>
    </div>
  </header>`;
}

export function cardHtml(instance, opts = {}) {
  const face = cardFace(instance);
  const classes = ['card', `rarity-${face.rarity}`, `type-${face.type}`];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.small) classes.push('card-small');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-uid="${instance.uid}"` : '';
  return `<div class="${classes.join(' ')}"${style}${action} title="${esc(face.name)}">
    <div class="card-cost">${face.cost}</div>
    <div class="card-name">${esc(face.name)}</div>
    <div class="card-art">${icon(face.art, opts.small ? 44 : 58)}</div>
    <div class="card-type">${face.type === 'attack' ? 'Attack' : face.type === 'skill' ? 'Skill' : 'Power'}</div>
    <div class="card-text">${esc(face.text)}</div>
  </div>`;
}

function statusChips(statuses) {
  const chips = [];
  if (statuses.strength) chips.push(`<span class="chip buff" title="Strength: attacks deal +${statuses.strength} damage">${icon('strength', 14)} ${statuses.strength}</span>`);
  if (statuses.vuln) chips.push(`<span class="chip debuff" title="Vulnerable: takes 50% more attack damage">${icon('vuln', 14)} ${statuses.vuln}</span>`);
  if (statuses.weak) chips.push(`<span class="chip debuff" title="Weak: attacks deal 25% less damage">${icon('weak', 14)} ${statuses.weak}</span>`);
  if (statuses.burn) chips.push(`<span class="chip burn" title="Burn: loses HP at the start of its turn">${icon('burn', 14)} ${statuses.burn}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const blockBadge = block > 0 ? `<span class="block-badge">${icon('shield', 15)} ${block}</span>` : '';
  return `<div class="unit-hp">${blockBadge}<span class="unit-hp-bar"><span style="width:${pct}%"></span></span><span class="unit-hp-num">${Math.max(0, hp)}/${maxHp}</span></div>`;
}

// ---- title ------------------------------------------------------------

export function titleScreen(seed) {
  return `<section class="screen title-screen">
    ${backdropSvg()}
    <div class="title-card">
      <div class="title-bell">${icon('bigbell', 84)}</div>
      <h1>EMBERFALL</h1>
      <p class="title-sub">Ashes of the Ninth Bell</p>
      <p class="title-blurb">You are the Ashwarden. Climb the burnt bell-tower,
      build your deck from what the fire left behind, and rekindle the Ninth Bell
      before the Hollow Bellkeeper tolls you out.</p>
      <button class="big-btn" data-action="new-run">Begin the Climb</button>
      <p class="title-seed">Run seed <b>${seed}</b> · 15 floors · one boss · no mercy</p>
      <div class="title-how">
        <span>${icon('sword', 17)} Click a card, then its target</span>
        <span>${icon('energy', 17)} 3 Energy each turn</span>
        <span>${icon('deck', 17)} Keys 1–9 play cards, E ends turn</span>
      </div>
    </div>
  </section>`;
}

// ---- map --------------------------------------------------------------

export function mapScreen(run, reachableIds) {
  const W = 820;
  const H = 612;
  const xFor = (col) => 120 + col * 195;
  const yFor = (floor) => H - 34 - (floor - 1) * ((H - 68) / (FLOORS - 1));
  let paths = '';
  let nodes = '';
  for (const row of run.map.floors) {
    for (const node of row) {
      for (const nextId of node.next) {
        const up = run.map.byId[nextId];
        const walked = node.visited && up.visited;
        const open = run.currentNodeId === node.id && reachableIds.includes(nextId);
        paths += `<line x1="${xFor(node.col)}" y1="${yFor(node.floor)}" x2="${xFor(up.col)}" y2="${yFor(up.floor)}" class="map-path${walked ? ' walked' : ''}${open ? ' open' : ''}"/>`;
      }
    }
  }
  for (const row of run.map.floors) {
    for (const node of row) {
      const info = NODE_INFO[node.type];
      const reachable = reachableIds.includes(node.id);
      const current = run.currentNodeId === node.id;
      const cls = ['map-node', `node-${node.type}`];
      if (reachable) cls.push('reachable');
      if (node.visited) cls.push('visited');
      if (current) cls.push('current');
      const size = node.type === 'boss' ? 62 : node.type === 'elite' ? 50 : 44;
      nodes += `<button class="${cls.join(' ')}" style="left:${xFor(node.col) - size / 2}px;top:${yFor(node.floor) - size / 2}px;width:${size}px;height:${size}px"
        ${reachable ? `data-action="enter-node" data-node="${node.id}"` : 'disabled'}
        title="Floor ${node.floor}: ${info.label}">${icon(info.icon, size - 16)}</button>`;
    }
  }
  const legend = Object.entries(NODE_INFO).map(([type, info]) =>
    `<div class="legend-row"><span class="legend-dot node-${type}">${icon(info.icon, 16)}</span>${info.label}</div>`).join('');
  return `<section class="screen map-screen">
    ${backdropSvg()}
    <div class="map-wrap">
      <svg class="map-paths" width="${W}" height="${H}">${paths}</svg>
      ${nodes}
      <div class="map-floor-label" style="top:${yFor(FLOORS) - 14}px">The Ninth Bell</div>
      <div class="map-floor-label" style="top:${yFor(1) - 14}px">Floor 1</div>
    </div>
    <aside class="map-side">
      <h2>Choose your road</h2>
      <p>Every path climbs to the Bellkeeper. Glowing rooms are within reach.</p>
      <div class="legend">${legend}</div>
      <div class="map-stats">
        <div>${icon('heart', 16)} ${run.hp}/${run.maxHp} HP</div>
        <div>${icon('coin', 16)} ${run.gold} Gold</div>
        <div>${icon('deck', 16)} ${run.deck.length} cards</div>
        <div>${icon('skull', 16)} ${run.elitesKilled} elites felled</div>
      </div>
    </aside>
  </section>`;
}

// ---- combat -----------------------------------------------------------

export function combatScreen(run, combat, ui) {
  const p = combat.player;
  const enemies = combat.enemies.map((enemy) => {
    if (enemy.hp <= 0) return `<div class="enemy dead" data-enemy="${enemy.uid}"></div>`;
    const intent = combat.describeIntent(enemy);
    const targetable = ui.targeting && !combat.busy;
    return `<div class="enemy${targetable ? ' targetable' : ''}" data-enemy="${enemy.uid}"
        ${targetable ? `data-action="target-enemy" data-uid="${enemy.uid}"` : ''}>
      <div class="intent" title="${esc(intent.detail)}">${icon(intent.icon, 22)}<span>${intent.label}</span></div>
      <div class="enemy-art">${creatureArt(enemy.art)}</div>
      <div class="unit-name">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
      ${statusChips({ ...enemy.statuses, strength: enemy.strength })}
    </div>`;
  }).join('');

  const handCount = combat.hand.length;
  // Big hands overlap harder so ten cards still fit the stage.
  const overlap = handCount <= 6 ? -9 : handCount <= 8 ? -22 : -34;
  const hand = combat.hand.map((instance, i) => {
    const face = cardFace(instance);
    const mid = (handCount - 1) / 2;
    const rot = (i - mid) * 4;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(instance, {
      action: 'play-card',
      selected: ui.selectedUid === instance.uid,
      unplayable: face.cost > p.energy || combat.busy,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1};margin:0 ${overlap}px`,
    });
  }).join('');

  const powers = Object.entries(p.powers).filter(([, v]) => v > 0)
    .map(([id, v]) => `<span class="chip power" title="Active power">${icon('flame', 14)} ${powerLabel(id)} ${v}</span>`).join('');

  return `<section class="screen combat-screen">
    ${backdropSvg()}
    <div class="combat-field">
      <div class="player-side">
        <div class="player-art" data-player="1">${creatureArt('warden')}</div>
        <div class="unit-name">The Ashwarden</div>
        ${hpBar(p.hp, p.maxHp, p.block)}
        ${statusChips({ ...p.statuses, strength: p.strength })}
        ${powers ? `<div class="chips">${powers}</div>` : ''}
      </div>
      <div class="enemy-row">${enemies}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile draw-pile" data-action="view-draw" title="Draw pile">
        ${icon('deck', 30)}<span>${combat.drawPile.length}</span><label>Draw</label>
      </div>
      <div class="energy-orb" title="Energy">${icon('energy', 30)}<b>${p.energy}/${p.maxEnergy}</b></div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-actions">
        <button class="end-turn" data-action="end-turn" ${combat.busy || combat.over ? 'disabled' : ''}>
          End Turn ${icon('bell', 20)}
        </button>
        <div class="pile discard-pile" data-action="view-discard" title="Discard pile">
          ${icon('discard', 26)}<span>${combat.discardPile.length}</span><label>Discard</label>
        </div>
      </div>
    </div>
    ${ui.targeting ? '<div class="target-hint">Choose a target — Esc to cancel</div>' : ''}
  </section>`;
}

function powerLabel(id) {
  return { ashVeil: 'Ashen Veil', kindling: 'Kindling', tollingDark: 'Tolling Dark', forgeHeart: 'Forge Heart' }[id] || id;
}

// ---- between fights ---------------------------------------------------

export function rewardScreen(run, reward, nodeType) {
  const cards = reward.cards.map((id) =>
    cardHtml({ uid: id, id, up: false }, { action: 'take-card' })).join('');
  const relic = reward.relic
    ? `<div class="reward-relic">${icon(RELIC_BY_ID[reward.relic].icon, 30)}
        <div><b>${esc(RELIC_BY_ID[reward.relic].name)}</b><span>${esc(RELIC_BY_ID[reward.relic].text)}</span></div></div>`
    : '';
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel reward-panel">
      <h2>${nodeType === 'elite' ? 'Elite felled!' : 'Victory'}</h2>
      <p class="panel-sub">You gather <b class="gold-text">${reward.gold} Gold</b> from the ashes.</p>
      ${relic}
      <p class="panel-sub">Add a card to your deck:</p>
      <div class="reward-cards">${cards}</div>
      <button class="ghost-btn" data-action="skip-card">Skip — take only the gold</button>
    </div>
  </section>`;
}

export function restScreen(run, healAmount) {
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel">
      <div class="panel-icon">${icon('flame', 54)}</div>
      <h2>A Resting Hearth</h2>
      <p class="panel-sub">Embers still glow here. Breathe, mend, or forge.</p>
      <div class="choice-row">
        <button class="choice-card" data-action="rest-heal">
          ${icon('heart', 36)}<b>Rest</b><span>Heal ${healAmount} HP</span>
        </button>
        <button class="choice-card" data-action="rest-forge">
          ${icon('hammer', 36)}<b>Forge</b><span>Upgrade a card</span>
        </button>
      </div>
    </div>
  </section>`;
}

export function forgeScreen(run) {
  const cards = run.deck.filter((c) => !c.up).map((instance) =>
    cardHtml(instance, { action: 'forge-card', small: true })).join('');
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel wide-panel">
      <h2>Choose a card to forge</h2>
      <p class="panel-sub">The anvil is hot. One card, made stronger forever.</p>
      <div class="card-grid">${cards || '<p>Every card is already forged.</p>'}</div>
      <button class="ghost-btn" data-action="back-to-rest">Back</button>
    </div>
  </section>`;
}

export function shopScreen(run, stock) {
  const cards = stock.cards.map((item, i) => {
    const sold = item.sold;
    const afford = run.gold >= item.price;
    return `<div class="shop-item${sold ? ' sold' : ''}">
      ${cardHtml({ uid: `shop-${i}`, id: item.id, up: false }, { small: true })}
      <button class="price-btn" data-action="buy-card" data-index="${i}" ${sold || !afford ? 'disabled' : ''}>
        ${sold ? 'Sold' : `${icon('coin', 16)} ${item.price}`}
      </button>
    </div>`;
  }).join('');
  const relics = stock.relics.map((item, i) => {
    const r = RELIC_BY_ID[item.id];
    const afford = run.gold >= item.price;
    return `<div class="shop-relic${item.sold ? ' sold' : ''}">
      <span class="relic-big">${icon(r.icon, 34)}</span>
      <div class="shop-relic-text"><b>${esc(r.name)}</b><span>${esc(r.text)}</span></div>
      <button class="price-btn" data-action="buy-relic" data-index="${i}" ${item.sold || !afford ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `${icon('coin', 16)} ${item.price}`}
      </button>
    </div>`;
  }).join('');
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel wide-panel">
      <h2>The Soot Merchant</h2>
      <p class="panel-sub">"Everything here survived the fire, warden. Mostly." You carry <b class="gold-text">${run.gold} Gold</b>.</p>
      <div class="shop-cards">${cards}</div>
      <div class="shop-relics">${relics}</div>
      <div class="shop-footer">
        <button class="ghost-btn" data-action="shop-remove" ${stock.removeUsed || run.gold < stock.removePrice ? 'disabled' : ''}>
          ${icon('discard', 16)} Remove a card — ${stock.removePrice} Gold
        </button>
        <button class="big-btn small" data-action="leave-shop">Leave</button>
      </div>
    </div>
  </section>`;
}

export function removeScreen(run) {
  const cards = run.deck.map((instance) =>
    cardHtml(instance, { action: 'remove-card', small: true })).join('');
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel wide-panel">
      <h2>Choose a card to remove</h2>
      <p class="panel-sub">The merchant feeds it to a small, polite flame.</p>
      <div class="card-grid">${cards}</div>
      <button class="ghost-btn" data-action="back-to-shop">Back</button>
    </div>
  </section>`;
}

export function eventScreen(run, event, outcome) {
  const choices = outcome
    ? `<p class="event-outcome">${esc(outcome)}</p>
       <button class="big-btn small" data-action="leave-event">Climb on</button>`
    : event.choices.map((choice, i) =>
      `<button class="choice-card wide" data-action="event-choice" data-index="${i}">
         <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span>
       </button>`).join('');
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel">
      <div class="panel-icon">${icon('question', 54)}</div>
      <h2>${esc(event.title)}</h2>
      <p class="event-body">${esc(event.body)}</p>
      <div class="choice-col">${choices}</div>
    </div>
  </section>`;
}

export function treasureScreen(run, relicId) {
  const r = relicId ? RELIC_BY_ID[relicId] : null;
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel">
      <div class="panel-icon gold">${icon('chest', 60)}</div>
      <h2>A Sealed Reliquary</h2>
      ${r
        ? `<div class="reward-relic">${icon(r.icon, 34)}<div><b>${esc(r.name)}</b><span>${esc(r.text)}</span></div></div>`
        : '<p class="panel-sub">Inside: only warm dust. You already carry everything it held.</p>'}
      <button class="big-btn small" data-action="leave-treasure">Take it and climb</button>
    </div>
  </section>`;
}

export function endScreen(run, score) {
  const win = run.over === 'win';
  const rows = [
    ['Floors climbed', score.parts.floors],
    ['Battles won', score.parts.battles],
    ['Elites felled', score.parts.elites],
    ...(win ? [['The Ninth Bell rekindled', score.parts.boss]] : []),
    ['Health remaining', score.parts.health],
    ['Gold', score.parts.gold],
    ['Deck', score.parts.deck],
    ['Relics', score.parts.relics],
  ].map(([label, value]) => `<div class="score-row"><span>${label}</span><b>${value}</b></div>`).join('');
  return `<section class="screen panel-screen">
    ${backdropSvg()}
    <div class="panel end-panel">
      <div class="panel-icon ${win ? 'gold' : ''}">${icon(win ? 'bigbell' : 'skull', 64)}</div>
      <h2>${win ? 'The Ninth Bell Rings Again' : 'The Tower Keeps You'}</h2>
      <p class="panel-sub">${win
        ? 'Dawn comes up the stairwell like a held breath released. The city below remembers its name.'
        : `You fell on floor ${run.floor}. The ash settles. Somewhere above, a bell does not ring.`}</p>
      <div class="score-table">${rows}
        <div class="score-row total"><span>Final score</span><b>${score.total}</b></div>
      </div>
      <button class="big-btn" data-action="new-run">Climb Again</button>
      <p class="title-seed">Seed ${run.seed} · Deck ${run.deck.length} cards · ${run.relics.length} relics</p>
    </div>
  </section>`;
}

// ---- overlays ---------------------------------------------------------

export function deckOverlay(title, instances) {
  const sorted = instances.slice().sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  const cards = sorted.map((instance) => cardHtml(instance, { small: true })).join('');
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-panel" data-stop="1">
      <h2>${esc(title)} <span class="overlay-count">${instances.length} cards</span></h2>
      <div class="card-grid">${cards || '<p>Empty.</p>'}</div>
      <button class="ghost-btn" data-action="close-overlay">Close</button>
    </div>
  </div>`;
}

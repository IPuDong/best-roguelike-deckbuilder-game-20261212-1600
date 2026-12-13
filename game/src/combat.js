// combat.js — the fight itself: energy, hands, intents, statuses.
// The engine owns the truth; the renderer only paints it. Every change
// is announced through hooks so damage numbers and shakes can land.

import { cardFace, makeCard } from './cards.js';
import { ENEMY_BY_ID, rollMove } from './enemies.js';

let sleepScale = 1;
export function setCombatSpeed(scale) {
  sleepScale = scale;
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms * sleepScale));

let nextEnemyUid = 1;

export class Combat {
  constructor(run, enemyIds, hooks = {}) {
    this.run = run;
    this.rng = run.rng;
    this.hooks = hooks;
    this.turn = 0;
    this.over = null; // 'win' | 'lose'
    this.busy = false;
    this.firstAttackDone = false;
    this.player = {
      hp: run.hp,
      maxHp: run.maxHp,
      block: 0,
      energy: 0,
      maxEnergy: 3,
      strength: 0,
      statuses: { weak: 0, vuln: 0, burn: 0 },
      powers: {},
    };
    this.enemies = enemyIds.map((defId) => {
      const def = ENEMY_BY_ID[defId];
      const hp = this.rng.int(def.hp[0], def.hp[1]);
      return {
        uid: nextEnemyUid++,
        defId,
        name: def.name,
        art: def.art,
        hp,
        maxHp: hp,
        block: 0,
        strength: 0,
        statuses: { weak: 0, vuln: 0, burn: 0 },
        intent: null,
        lastMove: null,
        enraged: false,
      };
    });
    this.drawPile = this.rng.shuffle(run.deck.map((c) => makeCard(c.id, c.up)));
    this.hand = [];
    this.discardPile = [];
    this.exhaustPile = [];
  }

  hasRelic(id) {
    return this.run.relics.includes(id);
  }

  emit(type, data = {}) {
    if (this.hooks[type]) this.hooks[type](data);
  }

  livingEnemies() {
    return this.enemies.filter((e) => e.hp > 0);
  }

  async start() {
    if (this.hasRelic('cracked-clapper')) this.player.block += 6;
    if (this.hasRelic('moth-wing')) {
      for (const e of this.enemies) e.statuses.weak += 1;
    }
    for (const e of this.enemies) e.intent = rollMove(this.rng, e);
    this.emit('state');
    await this.beginPlayerTurn();
  }

  async beginPlayerTurn() {
    this.turn += 1;
    const p = this.player;
    // Burn bites before anything else.
    if (p.statuses.burn > 0) {
      this.damagePlayer(p.statuses.burn, true);
      this.emit('float', { target: 'player', text: `-${p.statuses.burn}`, cls: 'burn' });
      p.statuses.burn -= 1;
      if (this.checkEnd()) return;
    }
    p.block = 0;
    p.energy = p.maxEnergy;
    if (this.turn === 1 && this.hasRelic('ninth-key')) p.energy += 1;
    if (this.turn % 3 === 0 && this.hasRelic('bell-rope')) p.energy += 1;
    // Powers tick at the start of the turn.
    if (p.powers.ashVeil) p.block += p.powers.ashVeil;
    if (p.powers.forgeHeart) p.strength += p.powers.forgeHeart;
    if (p.powers.tollingDark) {
      for (const e of this.livingEnemies()) this.damageEnemy(e, p.powers.tollingDark, true);
      if (this.checkEnd()) return;
    }
    let drawCount = 5 + (p.powers.kindling || 0);
    if (this.turn === 1 && this.hasRelic('warden-boots')) drawCount += 2;
    this.drawCards(drawCount);
    this.emit('state');
    this.emit('banner', { text: `Turn ${this.turn}` });
  }

  drawCards(count) {
    for (let i = 0; i < count; i++) {
      if (this.hand.length >= 10) return;
      if (!this.drawPile.length) {
        if (!this.discardPile.length) return;
        this.drawPile = this.rng.shuffle(this.discardPile);
        this.discardPile = [];
      }
      this.hand.push(this.drawPile.pop());
    }
  }

  canPlay(instance) {
    return !this.over && !this.busy && cardFace(instance).cost <= this.player.energy;
  }

  needsTarget(instance) {
    return cardFace(instance).target === 'enemy';
  }

  // Attack damage after Strength, Weak and Vulnerable.
  attackDamage(base, attacker, defender) {
    let dmg = base + (attacker.strength || 0);
    if (attacker.statuses && attacker.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (defender.statuses && defender.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
    return Math.max(0, dmg);
  }

  damageEnemy(enemy, amount, ignoreBlock = false) {
    let remaining = amount;
    if (!ignoreBlock && enemy.block > 0) {
      const absorbed = Math.min(enemy.block, remaining);
      enemy.block -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) this.emit('float', { target: enemy.uid, text: `Blocked ${absorbed}`, cls: 'block' });
    }
    if (remaining > 0) {
      enemy.hp -= remaining;
      this.emit('float', { target: enemy.uid, text: `-${remaining}`, cls: 'dmg' });
      this.emit('hit', { target: enemy.uid });
    }
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      this.emit('die', { target: enemy.uid });
    }
  }

  damagePlayer(amount, ignoreBlock = false) {
    const p = this.player;
    let remaining = amount;
    if (!ignoreBlock && p.block > 0) {
      const absorbed = Math.min(p.block, remaining);
      p.block -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) this.emit('float', { target: 'player', text: `Blocked ${absorbed}`, cls: 'block' });
    }
    if (remaining > 0) {
      p.hp -= remaining;
      this.emit('float', { target: 'player', text: `-${remaining}`, cls: 'dmg' });
      this.emit('hit', { target: 'player' });
    }
    // The Phoenix Feather refuses one death.
    if (p.hp <= 0 && this.hasRelic('phoenix-feather') && !this.run.featherUsed) {
      this.run.featherUsed = true;
      p.hp = 12;
      this.emit('float', { target: 'player', text: 'Phoenix Feather!', cls: 'heal' });
      this.emit('banner', { text: 'The feather burns — you rise!' });
    }
  }

  checkEnd() {
    if (this.over) return true; // the end hook fires exactly once
    if (this.player.hp <= 0) {
      this.over = 'lose';
    } else if (this.livingEnemies().length === 0) {
      this.over = 'win';
    }
    if (this.over) {
      this.run.hp = Math.max(0, this.player.hp);
      this.emit('state');
      this.emit('end', { result: this.over });
      return true;
    }
    return false;
  }

  async playCard(instance, targetUid = null) {
    if (!this.canPlay(instance)) return false;
    const face = cardFace(instance);
    const target = targetUid != null
      ? this.enemies.find((e) => e.uid === targetUid && e.hp > 0)
      : this.livingEnemies()[0];
    if (face.target === 'enemy' && !target) return false;

    this.busy = true;
    this.player.energy -= face.cost;
    this.hand = this.hand.filter((c) => c.uid !== instance.uid);
    this.emit('cardPlayed', { instance, face });
    this.emit('state');
    await sleep(180);

    const isAttack = face.type === 'attack';
    const doubleFirst = isAttack && !this.firstAttackDone && this.hasRelic('ember-locket');
    if (isAttack) this.firstAttackDone = true;

    for (const fx of face.fx) {
      await this.applyEffect(fx, target, doubleFirst);
      this.emit('state');
      if (this.checkEnd()) break;
      await sleep(140);
    }

    if (face.type === 'power' || face.kw.includes('exhaust')) {
      this.exhaustPile.push(instance);
    } else {
      this.discardPile.push(instance);
    }
    if (face.type === 'power' && this.hasRelic('tolling-heart')) {
      this.player.block += 4;
      this.emit('float', { target: 'player', text: '+4 Block', cls: 'block' });
    }
    this.busy = false;
    this.emit('state');
    this.checkEnd();
    return true;
  }

  async applyEffect(fx, target, doubleDamage = false) {
    const p = this.player;
    const burnBonus = this.hasRelic('kiln-glove') ? 1 : 0;
    switch (fx.k) {
      case 'dmg': {
        const hits = fx.hits || 1;
        for (let i = 0; i < hits && target.hp > 0; i++) {
          let dmg = this.attackDamage(fx.v, p, target);
          if (doubleDamage) dmg *= 2;
          this.damageEnemy(target, dmg);
          this.emit('state');
          await sleep(200);
        }
        break;
      }
      case 'dmgIfVuln':
        if (target.hp > 0 && target.statuses.vuln > 0) {
          let dmg = this.attackDamage(fx.v, p, target);
          if (doubleDamage) dmg *= 2;
          this.damageEnemy(target, dmg);
        }
        break;
      case 'dmgAll':
        for (const e of this.livingEnemies()) {
          let dmg = this.attackDamage(fx.v, p, e);
          if (doubleDamage) dmg *= 2;
          this.damageEnemy(e, dmg);
        }
        break;
      case 'block':
        p.block += fx.v;
        this.emit('float', { target: 'player', text: `+${fx.v} Block`, cls: 'block' });
        break;
      case 'draw':
        this.drawCards(fx.v);
        break;
      case 'energy':
        p.energy += fx.v;
        this.emit('float', { target: 'player', text: `+${fx.v} Energy`, cls: 'energy' });
        break;
      case 'vuln':
        target.statuses.vuln += fx.v;
        this.emit('float', { target: target.uid, text: 'Vulnerable', cls: 'debuff' });
        break;
      case 'vulnAll':
        for (const e of this.livingEnemies()) e.statuses.vuln += fx.v;
        break;
      case 'weak':
        target.statuses.weak += fx.v;
        this.emit('float', { target: target.uid, text: 'Weak', cls: 'debuff' });
        break;
      case 'weakAll':
        for (const e of this.livingEnemies()) e.statuses.weak += fx.v;
        break;
      case 'burn':
        target.statuses.burn += fx.v + burnBonus;
        this.emit('float', { target: target.uid, text: `Burn ${fx.v + burnBonus}`, cls: 'burn' });
        break;
      case 'burnAll':
        for (const e of this.livingEnemies()) e.statuses.burn += fx.v + burnBonus;
        break;
      case 'strength':
        p.strength += fx.v;
        this.emit('float', { target: 'player', text: `+${fx.v} Strength`, cls: 'buff' });
        break;
      case 'heal':
        p.hp = Math.min(p.maxHp, p.hp + fx.v);
        this.emit('float', { target: 'player', text: `+${fx.v} HP`, cls: 'heal' });
        break;
      case 'loseHp':
        this.damagePlayer(fx.v, true);
        break;
      case 'power':
        p.powers[fx.id] = (p.powers[fx.id] || 0) + fx.v;
        this.emit('banner', { text: `${cardFaceName(fx.id)} takes hold` });
        break;
    }
  }

  async endTurn() {
    if (this.over || this.busy) return;
    this.busy = true;
    // Discard the hand: Retain stays, Ethereal exhausts.
    const kept = [];
    for (const card of this.hand) {
      const face = cardFace(card);
      if (face.kw.includes('retain')) kept.push(card);
      else if (face.kw.includes('ethereal')) this.exhaustPile.push(card);
      else this.discardPile.push(card);
    }
    this.hand = kept;
    // The player's Weak/Vulnerable tick down after their turn.
    if (this.player.statuses.weak > 0) this.player.statuses.weak -= 1;
    if (this.player.statuses.vuln > 0) this.player.statuses.vuln -= 1;
    this.emit('state');
    await sleep(260);

    // Enemy phase: burn first, then each living enemy acts on its intent.
    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      if (enemy.statuses.burn > 0) {
        this.damageEnemy(enemy, enemy.statuses.burn, true);
        enemy.statuses.burn -= 1;
        this.emit('state');
        await sleep(240);
        if (this.checkEnd()) { this.busy = false; return; }
        if (enemy.hp <= 0) continue;
      }
      await this.enemyAct(enemy);
      this.emit('state');
      if (this.checkEnd()) { this.busy = false; return; }
      await sleep(220);
    }
    // Enemy debuffs tick down after their phase; roll fresh intents.
    for (const enemy of this.livingEnemies()) {
      if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;
      if (enemy.statuses.vuln > 0) enemy.statuses.vuln -= 1;
      enemy.block = 0;
      enemy.lastMove = enemy.intent;
      enemy.intent = rollMove(this.rng, enemy);
    }
    this.busy = false;
    await this.beginPlayerTurn();
  }

  async enemyAct(enemy) {
    const move = enemy.intent;
    if (!move) return;
    this.emit('enemyAct', { target: enemy.uid, move });
    await sleep(300);
    switch (move.kind) {
      case 'attack': {
        const hits = move.hits || 1;
        for (let i = 0; i < hits; i++) {
          const dmg = this.attackDamage(move.dmg, enemy, this.player);
          this.damagePlayer(dmg);
          this.emit('state');
          await sleep(240);
          if (this.player.hp <= 0) return;
        }
        break;
      }
      case 'block':
        enemy.block += move.v;
        this.emit('float', { target: enemy.uid, text: `+${move.v} Block`, cls: 'block' });
        break;
      case 'buff':
        enemy.strength += move.str;
        this.emit('float', { target: enemy.uid, text: `+${move.str} Strength`, cls: 'buff' });
        break;
      case 'guard':
        enemy.block += move.v;
        enemy.strength += move.str;
        this.emit('float', { target: enemy.uid, text: `+${move.v} Block`, cls: 'block' });
        break;
      case 'curse': {
        const p = this.player;
        if (move.weak) { p.statuses.weak += move.weak; this.emit('float', { target: 'player', text: 'Weak', cls: 'debuff' }); }
        if (move.vuln) { p.statuses.vuln += move.vuln; this.emit('float', { target: 'player', text: 'Vulnerable', cls: 'debuff' }); }
        if (move.burn) { p.statuses.burn += move.burn; this.emit('float', { target: 'player', text: `Burn ${move.burn}`, cls: 'burn' }); }
        break;
      }
      case 'drain': {
        const dmg = this.attackDamage(move.dmg, enemy, this.player);
        this.damagePlayer(dmg);
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
        this.emit('float', { target: enemy.uid, text: `+${move.heal} HP`, cls: 'heal' });
        break;
      }
    }
  }

  // Damage an intent will actually deal when the enemy acts. The player's
  // Vulnerable ticks down at the end of their turn, before the enemy phase,
  // so a single stack shown during the turn will already be gone.
  intentDamage(enemy, base) {
    const p = this.player;
    const defender = p.statuses.vuln > 1
      ? p
      : { ...p, statuses: { ...p.statuses, vuln: 0 } };
    return this.attackDamage(base, enemy, defender);
  }

  // What an intent badge should say, with honest damage numbers.
  describeIntent(enemy) {
    const move = enemy.intent;
    if (!move) return { icon: 'unknown', label: '?', detail: '' };
    switch (move.kind) {
      case 'attack': {
        const dmg = this.intentDamage(enemy, move.dmg);
        return {
          icon: 'sword',
          label: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`,
          detail: `Will attack for ${dmg}${move.hits > 1 ? ` damage ${move.hits} times` : ' damage'}`,
        };
      }
      case 'block':
        return { icon: 'shield', label: `${move.v}`, detail: `Will gain ${move.v} Block` };
      case 'buff':
        return { icon: 'buff', label: `+${move.str}`, detail: `Will gain ${move.str} Strength` };
      case 'guard':
        return { icon: 'shield', label: `${move.v}`, detail: `Will gain ${move.v} Block and ${move.str} Strength` };
      case 'curse': {
        const parts = [];
        if (move.weak) parts.push(`${move.weak} Weak`);
        if (move.vuln) parts.push(`${move.vuln} Vulnerable`);
        if (move.burn) parts.push(`${move.burn} Burn`);
        return { icon: 'debuff', label: '', detail: `Will apply ${parts.join(', ')} to you` };
      }
      case 'drain': {
        const dmg = this.intentDamage(enemy, move.dmg);
        return { icon: 'heart', label: `${dmg}`, detail: `Will drain ${dmg} HP and heal ${move.heal}` };
      }
      default:
        return { icon: 'unknown', label: '?', detail: 'Unknown intent' };
    }
  }
}

function cardFaceName(powerId) {
  return {
    ashVeil: 'Ashen Veil',
    kindling: 'Kindling Heart',
    tollingDark: 'Tolling Dark',
    forgeHeart: 'Heart of the Forge',
  }[powerId] || 'A power';
}

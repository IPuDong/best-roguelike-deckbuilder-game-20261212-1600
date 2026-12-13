// relics.js — keepsakes pried from the tower's dead. Each relic is a small
// permanent rule; combat and run code check for them by id at the moment
// they matter (combat start, first attack, rest site, gold payout...).

const R = (id, name, icon, text) => ({ id, name, icon, text });

export const RELICS = [
  R('cracked-clapper', 'Cracked Clapper', 'clapper', 'At the start of each combat, gain 6 Block.'),
  R('ember-locket', 'Ember Locket', 'locket', 'The first Attack you play each combat deals double damage.'),
  R('soot-purse', 'Soot Purse', 'purse', 'Gain 25% more Gold from combats.'),
  R('warden-boots', "Warden's Boots", 'boots', 'At the start of your first turn each combat, draw 2 extra cards.'),
  R('ninth-key', 'Key of the Ninth', 'key', 'Gain 1 extra Energy on your first turn of each combat.'),
  R('ashen-apple', 'Ashen Apple', 'apple', 'Rest sites heal 15 extra HP.'),
  R('bronze-lung', 'Bronze Lung', 'lung', 'At the end of each combat, heal 3 HP.'),
  R('grave-coin', 'Grave Coin', 'coin', 'Gain 80 Gold when you pick it up.'),
  R('tolling-heart', 'Tolling Heart', 'heart', 'Whenever you play a Power, gain 4 Block.'),
  R('moth-wing', 'Moth Wing', 'wing', 'Enemies start each combat with 1 Weak.'),
  R('kiln-glove', 'Kiln Glove', 'glove', 'Your Attacks apply 1 extra Burn when they apply Burn.'),
  R('bell-rope', 'Bell Rope', 'rope', 'Every 3rd turn, gain 1 extra Energy.'),
  R('charred-map', 'Charred Map', 'map', 'Shop prices are 20% lower.'),
  R('phoenix-feather', 'Phoenix Feather', 'feather', 'The first time you would die, survive with 12 HP instead.'),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// Pick a relic the player does not already carry.
export function rollRelic(rng, ownedIds) {
  const pool = RELICS.filter((r) => !ownedIds.includes(r.id));
  if (!pool.length) return null;
  return rng.pick(pool).id;
}

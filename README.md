# Emberfall — Ashes of the Ninth Bell

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/IPuDong/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/IPuDong/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)

A roguelike deckbuilder for the [make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Eight bells have fallen silent. The ninth tolls on its own, and the tower burns a
little higher each night. You are the Acolyte: climb 15 floors of branching stairs,
forge a deck from the ashes, and silence the Hollow Bellkeeper.

## How it plays

- **15-floor branching map** — battles, elites, rest sites, shops, events and
  treasure rooms. You choose the route; the tower chooses the consequences.
- **Honest combat** — 3 Energy, draw 5, Block that fades each turn. Enemy intent
  badges show the exact damage that will land, already accounting for your
  Vulnerable decaying at the end of your turn. No surprise hits.
- **36 cards** — attacks, skills and powers, every one upgradeable at rest sites.
  Build around Strength, Block engines, Exhaust synergies or raw bell-tolling force.
- **14 relics** — from the Ember Locket (first Attack each combat deals double)
  to the Phoenix Feather (cheat death once). Elites guard them, but elites only
  appear from floor 7, when your deck can actually answer them.
- **10 enemy kinds, 2 elites, 1 boss** — Cinder Imps, Bell Wraiths, the Twin
  Founder, the Widow of Ash, and the Hollow Bellkeeper (168 HP; it enrages at
  half health and tolls for 24).
- Rewards pay 16–30 gold (elites 40–60), card rarity rolls at 58/32/10, resting
  heals 30% or forges an upgrade, and shops sell cards, relics and card removal.

Everything is one static page — inline SVG art, WebAudio-synthesised sound, zero
network requests. Open `game/index.html` in a browser and climb.

## Development hooks

- `game/index.html?autotest=1&seed=N` — a greedy bot plays a full run and reports
  `AUTOTEST PASS/FAIL` (including an intent-honesty assertion every enemy phase).
- `game/index.html?shot=combat|map|reward|boss` — deterministic scenes used for
  the screenshots in `screenshots/`.
- `node main.ts` — copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR`
  (default `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).

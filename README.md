# Emberfall — Ashes of the Ninth Bell

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/IPuDong/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/IPuDong/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)

An original roguelike deckbuilder built for the
[make.fun bounty "Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the Ashwarden, climbing a burnt bell-tower city to rekindle the
Ninth Bell. Fifteen floors of branching rooms — battles, elites, events,
rest hearths, a soot merchant, sealed reliquaries — end at the Hollow
Bellkeeper. Build your deck from 36 cards, stack relics, read enemy
intents, and spend your 3 Energy wisely: every run is seeded, and every
seed is a different tower.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts        # then open http://localhost:8080
```

- Click a card, then click its target (or press 1–9; E ends the turn).
- Enemy intents above their heads tell you exactly what is coming.
- After each fight, draft 1 of 3 cards. Elites drop relics.
- Rest to heal or forge a card stronger; the shop sells cards, relics,
  and one polite card removal.

No network requests, no libraries, no image or audio files: every
creature is inline SVG drawn by code, every sound is a WebAudio synth.

## Layout

- `game/` — the playable game (static files; `index.html` + `styles.css` + `src/`)
  - `src/cards.js` card definitions · `src/enemies.js` foes and intents
  - `src/combat.js` the fight engine · `src/run.js` the climb between fights
  - `src/mapgen.js` the tower · `src/render.js` screens · `src/art.js` SVG art
  - `src/audio.js` synth SFX · `src/rng.js` seeded randomness · `src/main.js` boot/input
- `screenshots/` — real renders of the game (cover first)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

Hand in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see [LICENSE](LICENSE).

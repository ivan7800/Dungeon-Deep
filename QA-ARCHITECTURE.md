# Architecture and combat pass — Web Edition RC1

## Scope
Three runtime commits: `f4f8fa7` (architecture, patrol, attack cues and audio), `3610f60` (material fallback and accessibility), `1546efb` (authored landmarks and boss phases). No map topology, save schema, original asset catalog, campaign size, weapon or creature IDs changed.

- Twelve realm-specific ceiling landmarks with fixed footprints checked against authored walkable cells; threshold clearance retained. These decorate existing rooms, not a new layout or new boss arena.
- Local connected enemy patrol routes cached by effective map; blocked patrol waypoints can be skipped. Sentry and ambush behavior retained. No claim of per-enemy bespoke animation.
- All twelve bosses have phase-two pattern and range changes. Directional attack geometry uses line of sight; phase shown in HUD.
- Family/weight-dependent sound and swing duration, map legend and reduced-motion preference.
- Three.js derives normal and roughness maps from the existing atlas, retains the four catalogued authored materials when loaded, and does not add GLB assets. The 79 missing catalog slots remain: 32 creatures, 19 weapons, 28 separately authored materials.

## Evidence
The intermediate runtime commit 3610f60 passed GitHub Quality and dual Pages deployment (runs 46505950863 and 46505950921). The final runtime commit 1546efb passed local targeted suites: 22 combat, 18 Definitive, 25 RPG, all 12 renderer regions, five Reborn, and classic web build. Static triangle count remains below 110,000 for every region (maximum 100,112). Final extended simulated playthroughs: dawn with travel 15,094 steps; silence, witness and hollow 15,380 each; dawn on Abyss 15,444. These exercise movement, enemies, collecting, crafting, puzzles, travel (where selected), and save validation, not human gameplay. The previous intermediate revision also passed full local npm test (exit 0).

## Gates still open
Final runtime CI: [Quality](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46506594033), [dual deployment](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46506593537). See live status, not this snapshot. Local Chromium rejected localhost navigation with ERR_BLOCKED_BY_ADMINISTRATOR; local real-browser verification is not claimed. Physical controllers, Steam Deck, real GPU performance, subjective art review and a manual walkthrough of all rooms remain open. Do not mark 7.0 Definitive Edition as complete on the basis of these changes.

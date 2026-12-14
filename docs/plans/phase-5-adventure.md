# Phase 5 plan: the adventure update (stage 1 first)

Branch: `phase-5-adventure`, from `phase-4-content`. Asked for by the human on 14 Dec 2026: "more adventure, really funny, more puzzles, better fighting, waves before the boss, kills earn money, three power choices, fix the main menu". Inspiration for the *mechanics only* (waves, coin drops, pick one of three powers) is the survivor-like genre. Nothing is copied: no names, art, text or look from any existing game.

Rules that still apply: no new art (enemies reuse the credited Ninja Adventure sheets already in `public/assets/characters/`; coins, runes, cards and the title backdrop are drawn in code), every number in `config.ts`, every visible line an I18n key in `docs/TEXTS.md` + both JSON files, one commit per task, build before commit, stage 1 stays under the 4-minute cap.

Design checklists borrowed from the Claude Code Game Studios level-designer and economy-designer agents: every encounter is listed with its composition and position, the coin faucet is counted against the power sink, and the pacing is written down below.

## Stage 1 pacing (target for a skilled player, about 2:45; cap 4:00)

| Beat | Where (tiles) | Time | What happens |
|---|---|---|---|
| Arrive | spawn (4,10) | 10 s | Move / dash / attack prompts, Mira optional |
| The angry mob | village square, trigger x >= 12 | 70 s | 3 waves (below). Coins drop, 3-4 level-ups, pick one of three powers each time |
| Pip the thief | Pip appears at (20,5) | 20 s | Pip runs off with the key; catch him (touch) |
| The rune seal | four runes in a diamond around (19,11), in front of the gate | 15 s | Touching the gate with the key lights the runes in a random order; stand in the middle and shoot them in that order. A wrong rune summons two flame imps |
| Captain Brannic | hero arena | 40 s | Dialogue, then the charge fight. After 8 s he calls one wave of guards |
| Point | arena | 10 s | Hold E, kingdom map |

## Encounters (data: `encounters` in `stage1.json`)

| Encounter | Trigger | Wave | Enemies | Coins |
|---|---|---|---|---|
| mob | zone x 12-23, y 2-21 | 1 | 6 villagers | 6 |
| | | 2 | 5 villagers, 3 flame imps | 8 |
| | | 3 | 3 lions, 3 flame imps, 1 big lion | 3x2 + 3 + 8 = 17 |
| guards | `fight-started` + 8 s | 1 | 4 villagers | 4 |

Coin faucet: 35 coins (31 from the mob, 4 from the guards). Power sink: level n needs `LEVEL_COINS_BASE + (n - 1) * LEVEL_COINS_STEP` coins (4, 7, 10, 13 ...), so the mob gives 3 level-ups and the guards a fourth during the boss. Coins left on the floor fly to the king after 2.5 s and at the end of each wave. Powers reset at every stage start (other stages keep their balance); the coin total is kept for the run.

## Tasks

- **A.1 Enemies, waves, coins, powers.** `data/enemies.ts`, `data/powers.ts`, `Enemy`, `EnemyPool`, `WaveDirector`, `CoinPool`, `RunStats`, `PowerChoiceScene`, HUD coin counter, level bar, wave banner. Acceptance: walking into the square starts wave 1; killing drops coins; enough coins pause the game and show three cards (1/2/3, arrows + Enter, or mouse); the chosen power works at once.
- **A.2 Better fighting.** Bolts aim at the nearest enemy in range (else the facing); Shift dashes with a short invulnerability; multishot, pierce, damage, fire rate, size, orbiting souls; hit flash, knockback, death puff, screen shake on a hit, combo counter, enemy barks. Acceptance: the fight reads and feels clearly better; 60 FPS with 20 enemies.
- **A.3 Stage 1 adventure.** Pip steals the key (`thief` in the stage data), the rune seal on the gate (`seal`), Brannic's guards. Acceptance: the whole stage plays from spawn to the map in under 4 minutes.
- **A.4 Title screen.** A living backdrop drawn in code (sky, moon, castle, star), the king chased by the mob across the bottom, button panels, tagline, hint line, fade to the stage.
- **A.5 Wrap-up.** PROGRESS, GAME_DESIGN section 14, debug keys.
- **A.6 Waves and powers in stages 2-5** (asked for by the human, 14 Dec). Each stage gets a mob of themed enemies on the way and one wave of reinforcements during the hero fight (data: `encounters` in `stage2.json` ... `stage5.json`). New enemy kinds reuse credited sheets with a tint: elves (Fenn's sheet), cave wisps (the soul sheet), temple fishers (Marla's), castle guards (Brannic's), plus a big variant per stage. Enemies follow a flow field round walls (`FlowField`), spawn only on floor the king can reach (`SpawnFinder`), and an enemy stuck or far away is brought back near the king, so a wave always ends. When the hero falls, waiting waves are cancelled and any enemies still around run off (dropping their coins). Hero hp raised for the powered-up king. Acceptance: each stage's mob and boss reinforcements start, end, and the stage still fits in 4 minutes.

### Encounters, stages 2-5

| Stage | Mob trigger | Waves | Hero reinforcements |
|---|---|---|---|
| 2 wood | upper path, y 2-12 | 5 elves / 4 elves + 2 lions / 3 elves + big elf | Sylwen, +7 s: 4 elves |
| 3 cave | corridor x 4-6, y 9-13 | 6 wisps / 4 imps + 3 wisps / 3 imps + big imp | Grum, +7 s: 3 imps + 2 wisps |
| 4 temple | walkway x 10-22, y 14-20 | 4 fishers / 3 fishers + 3 wisps / 2 fishers + 2 imps + big fisher | Nerith, +7 s: 4 fishers |
| 5 castle | hall x 7-20, y 17-20 | 4 guards / 3 guards + 4 wisps / 3 guards + 3 imps / 2 guards + big guard | Cassian, +6 s: 3 guards, then 4 wisps |

Hero hp: Sylwen 48, Grum 60, Nerith 54, Cassian 72 (were 14, 18, 16, 22 before powers existed).

- **A.7 Playtest feedback (14 Dec).** Aim along the facing with a 20° aim help; new power card art; mini-boss specials (stomp, ember ring, summon) and Brannic's rage phase below half health; stage 1 map widened from 40 to 72 tiles with a winding road and a bandit ambush (zone x 16-17, 2 waves: 4 villagers / 3 villagers + 2 imps). Acceptance: shooting goes where the king faces; cards show icon, frame and pips; each mini-boss uses its specials with a warning first; Brannic announces his rage at half health; stage 1 plays from the road to the map with no errors.


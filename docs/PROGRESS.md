# Progress

Last updated: Monday 14 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-5-adventure` (from `phase-4-content`)
Current plan: `docs/plans/phase-6-requests.md` (F.1-F.5 done). Before it: `docs/plans/phase-5-adventure.md` (A.1-A.4, A.6, A.7 done). Phase 4 plan `docs/plans/phase-4.md` is complete.
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

**Phase 6 F.5 (14 Dec):** a **minimap** in the bottom-right corner of every stage (`Minimap`, UI scene): walls drawn once from the wall layer, then dots for the king (gold), enemies (red), people (green), the hero (purple) and the closed gate (orange), 10 times a second; hidden while a dialogue is open. The **kingdom map** (`KingdomMapScene`) opens with the map key (Tab by default) during play and pauses the stage: a code-drawn island with the five places, each with a small code-drawn picture and its name (Ashvale Village, Whispering Wood, Hollow Cave, Lake Temple, The Castle), the journey road, gold ticks on finished places, the star lines lit so far, and a pulsing "You are here". Tab or Esc closes it. The map between stages draws the same kingdom (`KingdomArt`) with rings round the places. The training ground got its map lesson (8 lessons now). 9 new EN/AR keys. Tested in the browser: open, close, reopen; stage map after a point; no console errors.

**Phase 6 F.4 (14 Dec):** Settings has two new rows. **Difficulty** (Easy / Normal / Hard, saved): king hearts 7 / 5 / 4, wave enemy hp x0.7 / 1 / 1.4, enemy speed x0.85 / 1 / 1.15, hero hp x0.7 / 1 / 1.3 (`DIFFICULTIES` in config.ts); it applies from the next stage start. **Controls** opens `ControlsScene`: every rebindable action (move x4, dash, bolt, talk, kingdom map) with its key; choose a row and press a key, Esc cancels, a used key swaps, fixed keys (left click sword, Esc, M, arrows, Enter) are listed and refused; Reset restores the defaults; saved in localStorage (`Controls`). A running stage picks up a new key at once. `MenuList` got a `text` value kind. 18 new EN/AR keys. Tested in the browser: Hard gives 4 hearts in the stage and HUD, Dash rebound to Q and saved, reset works, no console errors.

**Phase 6 F.3 (14 Dec):** Start on the title now opens the **training ground** (`training.json`, code-drawn room, `GameState.trainingStageId`) before stage 1. A big tutorial box (`TrainingBox`, top centre: lesson count, large instruction, keys drawn as keycaps, progress dots, green "Well done!") runs 7 lessons from `TrainingCoach`: move, dash, shoot 3 straw dummies, sword 3 dummies, talk to Oswin, pause and resume, then E starts stage 1. Enter skips the training. The dummy is a still, harmless enemy (`dummy`, behaviour `still`). Key names in the lessons come from the new `Controls` store (defaults W A S D, Shift, Space, E, Tab), which `InputSystem` now reads. 15 new EN/AR keys (TEXTS.md "Phase 6: training ground"). Bot-tested through every lesson into stage 1, no console errors. `?debug&stage=stage1` still jumps past it.

**Phase 6 F.2 (14 Dec):** stage 1 is a long road, 128 tiles wide (was 72; the human chose to ignore the 4-minute cap for it). Built by script from the designer's map: village start with Mira and Oswin (cols 0-23), farm road (24-55, wave 1: 9 villagers + 3 imps), old fields (56-87, wave 2: 7 villagers, 4 imps, 3 lions), market square (88-111, wave 3: 4 villagers, 4 lions, 4 imps, big lion), then the gate and Brannic's arena (112-127). Small quiet groups wait at the start of each road (`quiet` encounters, no banner); area waves name themselves (`banner`: "Wave 1: The Farm Road"...). Five heart potions on the way. Pip, the seal and the guards moved with the square. 11 new EN/AR keys (TEXTS.md "Phase 6: the long road"). Bot run: all seven encounters start and clear in order, Pip appears, no console errors. The two farm segments and the market square reuse the designer's tiles, so they look alike: the designer may want to touch them up in Tiled.

**Phase 6 F.1 (14 Dec, the human's list):** left mouse button swings a sword toward the mouse (`Sword`, 2 damage + Heavy Crown, 120° wedge, code-drawn slash). Four new power cards with code-drawn icons: Royal Thunder (lightning every 2.6 s on the nearest enemy, +1 target per pick), Loyal Spirits (2 tinted soul ghosts per pick that dart at enemies), Blade Whirl (a ring of blades every 3.2 s, faster per pick), Royal Shield (a bubble eats one hit, back after 6 s, 2 s less per pick). Heart potions (`heals` in the stage data, credited `heart_potion.png`) heal 1 heart, only when the king is hurt. 9 new EN/AR keys (TEXTS.md "Phase 6: sword and new powers"). Tested in the browser: sword kills a villager, shield blocks one hit, potion heals, no console errors.

**Phase 5, adventure update (14 Dec, asked for by the human):** stage 1 is now an adventure. Walking into the village square starts 3 waves of angry villagers, flame imps, lions and a big lion (credited Ninja Adventure sheets, no new art). Kills drop coins; coins fill a level bar; every level pauses the game and offers 3 of 10 funny powers (1/2/3, arrows + Enter, or mouse). Bolts auto-aim at the nearest enemy, Shift dashes with i-frames, orbiting souls, sparks, shake, combo and enemy shouts. After the mob Pip steals the key and must be caught; touching the gate with the key starts the rune seal (watch the order, shoot the four runes from the middle; a wrong rune summons 2 imps). Brannic has 30 hp and calls 4 guards 8 s into the fight. Powers reset each stage; the coin total is kept for the run (`GameState.coins`). New title screen: code-drawn night scene, castle, moon, fireflies, the mob chasing the king (and back) along the bottom, panels and a tagline; Settings and Credits share the backdrop. 50 new EN/AR text keys (TEXTS.md, "Adventure update", "Powers", "Enemy shouts"): **a native speaker should read the Arabic once.** Debug: `N` kills all enemies, `P` forces a level-up. Tested by bot in the browser: whole stage 1 from spawn to the point works, no console errors, 60 FPS with the pane visible.

**Title picture (14 Dec, the human's decision):** the title screen now shows the team's throne-room picture (`public/assets/ui/title_bg.jpg`, made with Google Gemini, credited in CREDITS.md; AGENTS.md clarification 7 allows AI backgrounds but not AI characters). Title, tagline and buttons sit in a shaded right column and are still text from `I18n` (English and Arabic checked). The eye in the window glows, magic drifts from the king's potion, dust floats. Settings and Credits show the same picture dimmed. The code-drawn night scene and the running mob are gone from the title.

**Phase 5 feedback round (14 Dec, the human's playtest):** (1) Shots no longer snap to any nearby enemy: bolts fly where the king faces and only bend onto an enemy inside a 20° cone in front of him (`AIM_ASSIST_DEG`); `tut.aim` text changed. (2) New power cards drawn in code: a picture per power (`PowerIcons`), gold frame with corner gems, medallion, ribbon name, pips for how often a power was taken, glow on the selected card, cards flip in, golden rays turn behind (`PowerCardArt`). (3) Boss powers: every wave mini-boss uses two special attacks in turn (`EnemySpecials`: stomp with a red floor warning, a ring of embers, or calling 2 helpers), each with a funny shout; Brannic now uses `charge_rage` (`RagePattern`): at half health he gets furious (HUD line, shake), rests less and stomps between charges. (4) Stage 1 map is 72 tiles wide (was 40): 32 new columns of countryside west of the village (a winding road round two small forests, a farmhouse, bushes, flowers), the village fence has a gap for the road. A bandit ambush (2 small waves) waits on the road; Pip now waits for `encounter-cleared:mob`. All stage 1 positions moved +32 tiles. Map made by script from the designer's map (`public/assets/levels/stage1.json`); the designer may want to touch it up in Tiled. Mob wave 1 trimmed to 5 villagers to protect the 4-minute cap.

**Phase 5, stages 2-5 (A.6):** every stage now has a themed mob (3 or 4 waves with a big mini-boss) and reinforcements during the hero fight: elves in the wood, wisps and imps in the cave, fishers in the temple, guards in the castle (tinted credited sheets, no new art). Enemies path round walls (`FlowField`), spawn only where they can reach the king (`SpawnFinder`), and a stuck or lost enemy is brought back, so no wave can hang. Beating the hero cancels waiting waves and the rest run off. Hero hp raised (Sylwen 48, Grum 60, Nerith 54, Cassian 72). 18 new EN/AR text keys (TEXTS.md, "Enemy shouts, stages 2-5", "Encounters, stages 2-5"). Bot-tested: each mob and each boss fight with reinforcements starts and ends, no console errors, 60 FPS; bot mob times 20-60 s, boss fights 16-30 s with the king standing still next to the hero.


**The game is complete from title to credits** on `phase-4-content` (not merged, not pushed): title, five stages from the Tiled maps, five heroes with their own attacks, the kingdom map, the ending, credits, settings, pause, death, music and sound, English and Arabic. Remaining work is testing and balance by the human (see Next action). The history of each step is below.

**S.1 (14 Dec):** stages 1-5 run in order from the five Tiled maps (`?debug&stage=stageN` jumps); after stage 5 a placeholder ending (closed star, E = new game, `GameState` reset). Heroes 2-5 are a TEMP `charge` block in `heroes.ts` and `config.ts` (placeholder sprite, like Fenn, Dorrin, Marla). Debug `G` opens the gate of a keyless stage (stage 4 until S.3).

**S.3 (14 Dec):** stage 4 switch puzzle. The king steps on the floor switches (GAME_DESIGN says "step on"; no E press, so no new text key). Order is `switches.order` in `stage4.json`; positions come from the Tiled objects `switch_<id>`. Wrong order: all three flash red and reset (`switch-wrong`, no message text). Right order opens the gate (`switches-solved`). A keyless gate no longer says "find the key". Debug: `window.game` exists in `?debug`.

**S.5-S.8 (14 Dec):** a normal load opens the Title (Start, Settings, Credits; `?debug&stage=` still jumps in). Settings: language (arrows, no new text key), music and effect volume bars, fullscreen, Back; saved to localStorage (`Settings.ts`). Esc in play opens Pause (Resume, Settings, Quit). Death now opens the Death screen ("You have fallen.", Retry stage, Quit) after `DEATH_SCREEN_DELAY_MS`; "DEAD" is gone. Credits scroll from `src/data/credits.ts`. Menus share `MenuList` (keyboard and mouse) and emit `menu-move` / `menu-select` on the game emitter. One commit for the four screens because they share the menu code.

**Heroes (14 Dec):** Phase 3 P.1-P.5 done here (no separate `heroes-patterns` branch). `EnemyProjectilePool` (40, made once), patterns `aimed_arrow` (Sylwen), `shockwave` (Grum), `water_orb` (Nerith), `combined` (Cassian: charge, arrows, one ring; rests x0.7 at half hp). Real sprites for Fenn, Dorrin, Marla, Nerith, Cassian, Sylwen (32 px), Grum (50 px flame, idle strip only) and the soul. `?debug&hero=<id>` puts a hero in the test room (F starts it); the overlay shows enemy shots. P.6 balance pass still needs the human.

**S.9 (14 Dec):** real ending. The fifth point flashes the map white. Ending: white flash, the souls (character sprites, pale additive glow; 9 people met plus 14 nameless souls, Mira last) stream into a code-drawn bottle; cut to a code-drawn throne room; hold E (`ENDING_HOLD_MS`) to drink, letting go drains the bar; the bottle empties and the king turns pale; "You are immortal." / "Forever is a long time to be alone." typed; fade to Credits, then Title. GameState resets. The HUD now shows the bottle (bottom left), and the map bottle fills by 20%. No `bottle_0..5.png` exist, so the bottle is drawn in code.

**S.2 (14 Dec):** stage 3 is `dark: true`. `Darkness` covers the world except a soft circle around the king: `LANTERN_RADIUS_DIM` until Dorrin's chat ends (`gives: "lantern"` in the stage data, event `item-given`), then it widens to `LANTERN_RADIUS`. Used the plan's fallback (overlay with a soft hole) instead of Phaser lights: one image and four rectangles, no per-frame cost, works on tile layers without setup. No lantern HUD icon (no art).

**S.4 (14 Dec):** `AudioSystem` (`GameAudio`): 8 music tracks and 15 effects from Ninja Adventure (CC0), list in `docs/AUDIO.md`. Each stage names its `music`; boss music during fights; menu, key, gate, hit, death, switch, lantern, map and ending sounds. Volumes from Settings, applied at once. `M` mutes. Boot shows a loading bar (about 10 MB, mostly music). Human: confirm the `ready2/audio` files are the Ninja Adventure ones.

**S.10 (14 Dec):** stage 1 tutorial lines come from `prompts` in `stage1.json` (`TutorialPrompts`): move and key at the start, the gate hint after the key, the attack hint when the fight starts; each shows once per stage load through `hud-message`. A small star (points lit so far) sits in the HUD top right (`StarHud`). Pause (Esc) and mute (M) came with S.5-S.8 and S.4. The tutorial lines are a MUST in GAME_DESIGN; their text keys already existed.

## Phase 2 checklist

- [x] 2.0 Housekeeping
- [x] 2.1 Real sprites for the king and Mira
- [x] 2.2 Stage registry (no more hard-coded test room)
- [x] 2.3 Key and gate
- [x] 2.4 Hero data and the charge hero (Brannic)
- [x] 2.5 Hero dialogue and fight flow
- [x] 2.6 Point activation and the kingdom map
- [x] 2.7 Death and restart (temporary)
- [x] 2.8 Real art for stage 1 (Tiled map, Brannic, Oswin, key; gate still code-drawn)
- [x] 2.9 Wrap-up: PROGRESS, README, CREDITS. **Open:** timed play-through by the human (target ~120 s, limit 4 min)

Phase 1: all eleven tasks done and merged. Phase 0: done, deployed on Vercel.

## Next action

0. Human: play stages 1-5 once with a stopwatch each (stage 1 is now longer: road ~20 s + ambush ~25 s more; if it passes 4:00, drop the ambush's second wave in `stage1.json`) (cap 4:00 per stage; the bot cannot judge real dodging). Stage 1: (cap 4:00; a bot needed ~1:30 for the mob, ~8 s for Pip, ~10 s for the seal, ~50 s for Brannic without powers). Tune in `config.ts` (enemy hp and speed, `LEVEL_COINS_*`, `HERO_*_HP`) or the waves in the `stageN.json` files. Then review and merge `phase-5-adventure`.

1. Human: play the whole game once with a stopwatch (each stage under 4 minutes, GAME_DESIGN target ~120 s) and in Arabic once. Note the times here.
2. Human: P.6 balance pass (hero HP, rests, projectile speeds are in `config.ts`; Cassian especially).
3. Human: confirm the `ready2/audio` files are Ninja Adventure (CC0), and decide the Craftpix question (see Known problems) before anything goes public.
4. Designer: close the fence gaps in the stage 1 map (first known problem).
5. Human: review the diff, merge `phase-4-content` into `main` (`phase-2-stage1` is already inside it), push, check the Vercel build. Nothing was pushed by the AI.

## Known problems

- Phase 5: hero fights may now be too short for a king with strong powers (Grum fell in 3 s to multishot + damage with the king standing next to him) or too long for one who chose speed/magnet powers; only a timed human run can settle the `HERO_*_HP` numbers. `Enemy.ts` is ≈240 lines. Pip appears close to the king, so on a very fast mob clear he may land near the gate. The `seal-requested` event repeats while the king pushes the gate (harmless; the seal ignores it once started). `StageScene` (≈275 lines), `StageInteractions` (213), `King` (≈210) and `StageLoader` (≈210) are over the 200-line guide.

- **Map bug (stage 1):** the fence at columns 24-25 alternates `walls` rows with `above`-only rows, so the king walks through the fence on rows 2, 4, 6, 8, 12, 14, 16, 18, 20 and can skip the gate. Still present on 13 Dec. Designer fix: every fence row needs a tile in `walls`. The code was not changed for it.
- **Craftpix licence:** `public/assets/craftpix/` (20 files) is committed and is copied into `dist/` by Vite, so a deploy publishes it. The licence forbids redistribution: remove or gitignore it before the repo or the build goes public, unless the organizers accept a private repo. Stages 3 and 5 load `dungeon/PNG/walls_floor.png`.
- A death retry keeps `GameState`; only boot and the ending's new game reset it. Maps 3 and 5 name `craftpix/dungeon/walls_floor.png`; the file is in `craftpix/dungeon/PNG/`, which the stage data uses.
- Placeholders still drawn in code: gate (no publishable gate art), hearts, bolt, star point, kingdom map, enemy orbs and embers, switches. 
- Debug `H` during the short wait before the death screen cancels it.
- `npc_pip` in the map is ignored: Pip has only an unchecked `spritesheet.png` and no lines.
- `F` (debug) starts the fight directly. A defeated hero stays defeated until the Stage restarts.
- `StageScene.ts` (263 lines), `UIScene.ts` (205) and `Hero.ts` (204) are over the 200-line guide. Splitting StageScene is a safe later cleanup.
- The JS bundle is 1.6 MB (Vite warns about chunk size; Phaser is most of it). Not a problem for now.
- `npm run build` sometimes times out in the cleanup of the old `dist/` (`safe-delete`). It passed on 13 Dec; if it hangs, delete `dist/` by hand.
- Arabic text direction is fixed in the Phaser `Text` constructor, so a language change rebuilds the Text objects. Do not restyle them in place.
- `phase-2-stage1` and `phase-4-content` exist locally only (`main` on GitHub is behind). Nothing is pushed: the human pushes and checks the Vercel link.
- Stage 4 switch order (moon, wave, star) is only discoverable by trying; a wrong try resets with a red flash. Check that it feels fair in play.
- No lantern icon in the HUD (no art); the light circle itself shows the lantern.
- First load downloads about 10 MB of audio behind the loading bar.

# Progress

Last updated: Monday 14 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-4-content`
Current plan: `docs/plans/phase-4.md` (S.1-S.10 done; Phase 3 hero patterns P.1-P.5 done on this branch)
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

Phase 2 code is done; the 2.9 play-through timing is waiting for the human. Stage 1 plays end to end on the designer's Tiled map (`?debug&stage=stage1`): talk to Mira and Oswin, take the key, open the gate, Brannic's dialogue and charge fight, hold E on the star point, kingdom map with point A lit, back to stage 1. Death shows "DEAD" and E restarts the stage. README explains how to play it; CREDITS lists every asset in use and every imported one that is not used yet. The test room is still the default load.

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

1. Human: time a full play-through of stage 1 (arrive to map screen) and note it here.
2. Designer: close the fence gaps in `stage1.json` (see first known problem).
3. Human: review the Phase 2 diff, merge `phase-2-stage1` into `main`, then Phase 3 (`docs/plans/phase-3-heroes.md`).

## Known problems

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
- `main` and `phase-2-stage1` exist locally only. Nothing is pushed yet: the human pushes and checks the Vercel link.

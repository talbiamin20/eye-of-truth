# Phase 2 plan: Stage 1 end to end (vertical slice)

Branch: `phase-2-stage1` (create from `main` after `phase-1-core` and `assets-import` are merged).
Goal: one full stage that plays from start to finish with real art: arrive, talk, find the key, open the gate, hero dialogue, hero fight, point activates, kingdom map. Everything is built so stages 2 to 5 are only new data plus one new hero pattern.

Standard prompt for every task:

```
Read AGENTS.md and docs/plans/phase-2.md and docs/ASSETS.md.
Do ONLY Task 2.X. Then report: files changed, how to test, known problems.
```

Rules that still apply: one task = one commit, `npm run build` passes, no hard-coded visible text, every balance number in `src/config.ts`, update `docs/PROGRESS.md` and `CREDITS.md` in the same commit, stop and report after 2 failed attempts.

## Task 2.0 Housekeeping (small, do first)

1. Bug: closing a dialogue with Space fires a bolt in the same frame, because input is re-enabled while Space is still down. Fix: after `dialogue-finished`, ignore `attackHeld()` until Space has been released once. Do not add a timer.
2. `docs/PROGRESS.md` is too long. Move all the per-task detail into `docs/PROGRESS_ARCHIVE.md` (copy as is). Rewrite `docs/PROGRESS.md` to at most 60 lines: current phase, task checklist with done marks, known problems, next action. From now on each task adds at most 5 lines to PROGRESS.md.
3. No other change.

Done when: Space closes a dialogue without a bolt; PROGRESS.md is short; build passes.

## Task 2.1 Real sprites for the king and Mira

Read `docs/ASSETS.md` sections 2, 3, 6 first. Sprites are in `public/assets/characters/<id>/`.

1. Create `src/data/characters.ts` as described in ASSETS.md section 6. Add entries for `king` (folder `king`) and `mira`.
2. Load their sheets in BootScene with `this.load.spritesheet` (frame 16x16) and create the animations: `<id>-walk-down/up/left/right`, `<id>-idle`. Walk: 4 frames, 8 fps, repeat. Look at the image to confirm the row order; if it is not down, up, left, right, fix the data, not the code.
3. `King` uses the real sprite: plays the walk animation for the current direction, idle when still. Physics body is small and at the feet (width 10, height 8, offset set from the data), not the whole sprite.
4. `Npc` takes its texture from characters data by `npcId`.
5. Depth sorting for the 2.5D feel: every frame set depth of king and NPCs to their `y` (feet).
6. Remove the `king` and `npc` placeholder textures only if nothing else uses them.

Config: none.
Done when: the king animates in four directions, Mira is the real Princess sprite, walking behind and in front of Mira sorts correctly, hitbox is small (check with `?debug`), CREDITS has the Ninja Adventure row.

## Task 2.2 Stage registry (no more hard-coded test room)

1. Create `src/data/stages/index.ts` exporting `STAGES: Record<string, StageData>` and a function `getStage(id)`. Register `test_room`.
2. `StageScene` receives `{ stageId }` through `init(data)` and loads that stage. Default is `test_room` when started without data. Remove the `?raw` import from StageScene.
3. Extend `StageData` (in StageLoader.ts) with optional fields, all in tile coordinates, all optional so old files still work:
   `key: { x, y }`, `gate: { x, y, w, h }`, `heroZone: { x, y, w, h }`, `hero: { id, x, y }`, `point: { x, y }`, `nextScene: string`.
4. Add `stage1.json` with its own small layout (copy the test room, change the walls) and the fields above filled in: key, gate in a wall rectangle, hero zone and hero spawn behind the gate, point marker. Mira stays. Dialogue keys for the hero come from `src/data/heroes.ts` (Task 2.4), not from the stage file.

Done when: `?debug&stage=stage1` (read the `stage` URL parameter in debug mode only) loads stage1; a normal load still loads `test_room`; build passes.

## Task 2.3 Key and gate

1. Key pickup: a `Key` entity at `data.key`. When the king is within `KEY_PICKUP_RANGE` of it, it is collected: hide it, emit `key-collected` on the Stage scene. Show a small key icon in the HUD (code-drawn placeholder is fine).
2. Gate: a `Gate` built from `data.gate`: a static body that blocks the king, drawn as a block. When `key-collected` fires, it opens: remove the body, change its look, emit `gate-opened`. It must not open any other way.
3. HUD text uses keys: add `ui.key_found` and `ui.gate_locked` to BOTH `en.json` and `ar.json` only after asking the human to approve the wording (the JSON files are provided by the human). If the keys are missing at this point, stop and ask.
4. Touching the closed gate without the key shows `ui.gate_locked` for 1.5 seconds.

Config: `KEY_PICKUP_RANGE = 14`, `GATE_MESSAGE_MS = 1500`.
Done when: walking into the gate without the key is blocked with a message; picking the key opens the gate; events appear in the debug overlay log if you add them there.

## Task 2.4 Hero data and the charge hero (Brannic)

1. Create `src/data/heroes.ts`: a table keyed by hero id with `texture` (character id), `hp`, `pattern` (string id), `dialogue` (the `hero1.*` keys with speakers, from docs/TEXTS.md), `nameKey`.
2. Create `src/entities/Hero.ts`: an Arcade sprite with `hp`. A bolt hitting it removes `BOLT_DAMAGE` hp, recycles the bolt, flashes the sprite for `HERO_HIT_FLASH_MS`. At 0 hp it emits `hero-defeated` on the Stage scene and disables itself. A hero touching the king calls `king.takeDamage(HERO_CONTACT_DAMAGE)`.
3. Patterns are separate small classes in `src/entities/patterns/`, selected by the pattern id. Create `ChargePattern` for Brannic: idle for `CHARGE_REST_MS`, then a telegraph of `CHARGE_TELEGRAPH_MS` (hero stays still and flashes), then a straight dash toward the king's position at that moment at `CHARGE_SPEED` for `CHARGE_DURATION_MS`, then rest. Stop at walls. Use delta time, no timers that survive a scene restart.
4. Show a hero health bar at the top center of the UI scene, hidden until the fight starts.
5. The hero is created from `data.hero`, inactive until the fight starts (Task 2.5). Use the `hero` placeholder texture until sprites are wired (Task 2.1 pattern, in 2.8).

Config: `HERO_CONTACT_DAMAGE = 1`, `HERO_HIT_FLASH_MS = 100`, `HERO_BRANNIC_HP = 12`, `CHARGE_REST_MS = 900`, `CHARGE_TELEGRAPH_MS = 700`, `CHARGE_SPEED = 150`, `CHARGE_DURATION_MS = 600`.
Done when: with `?debug` a hotkey `F` starts the fight; the hero charges, the telegraph is readable, bolts hurt it, it dies after 12 hits, contact costs a heart with the 800 ms protection.

## Task 2.5 Hero dialogue and fight flow

1. When the king enters `data.heroZone` after `gate-opened`, start the hero dialogue (use the existing dialogue system, keys from heroes data). Input is locked during it.
2. When the dialogue finishes, start the fight (Task 2.4 `F` hotkey logic moves here, keep `F` as a debug skip).
3. Fight states in one small class `FightController`: `idle`, `dialogue`, `fighting`, `won`. Events: `fight-started`, `hero-defeated`. Show the health bar only while `fighting`.
4. If the king dies during the fight, the fight resets (Task 2.7 handles the screen).

Done when: gate open, walk in, dialogue plays in both languages, fight starts, the hero can be defeated.

## Task 2.6 Point activation and the kingdom map

1. Create `src/systems/GameState.ts`: a singleton that stores `activatedPoints: string[]` (stage ids) and `currentStageIndex`. Plain data, resettable.
2. After `hero-defeated`: show the point marker at `data.point` (code-drawn glowing circle), wait for the king to stand on it and hold E for `POINT_HOLD_MS`, then emit `point-activated`, record it in GameState, then go to the `MapScene`.
3. `MapScene`: UI scene at zoom 1. Code-drawn placeholder (dark background, the five point positions, the star lines). Kingdom map size is 320x180 drawn at x4; vertex positions A(160,26), B(229,76), C(202,156), D(118,156), E(92,76). Stage to vertex: stage1=A, stage2=C, stage3=E, stage4=B, stage5=D. Activation order is A, C, E, B, D, so the lines drawn in turn are A-C, C-E, E-B, B-D, and the last D-A closes the star. Draw only the lines whose two points are both activated and consecutive in that order. Animate the new point with a pulse of `MAP_PULSE_MS`.
4. After `MAP_SHOW_MS` or on E, continue to `data.nextScene` (for now: restart the title placeholder, i.e. stage1 again, until stage 2 exists).
5. All visible text through I18n keys; ask the human for wording of any new key (the JSON files are provided by the human).

Config: `POINT_HOLD_MS = 1200`, `MAP_PULSE_MS = 800`, `MAP_SHOW_MS = 4000`.
Done when: defeating the hero, standing on the marker, holding E, ends on the map with point A lit.

## Task 2.7 Death and restart (temporary)

1. On `player-died`, show the temporary overlay (keep "DEAD" for now) and wait for E, then restart the Stage scene with the same stage id, hearts full, key and gate state reset.
2. Check that a restart leaves no duplicated listeners, hotkeys or bolts (play: die, restart, die, restart three times and watch the debug overlay).

Done when: dying and restarting works repeatedly without errors or doubled events.

## Task 2.8 Real art for stage 1

Depends on the designer's map. If the Tiled map (`public/assets/levels/stage1.json`) is not ready, do only items 1 and 2 and report.

1. Hero sprite: wire `brannic` (and the key and gate) into characters data and the Hero entity.
2. Tiled loader `src/systems/TiledStageLoader.ts` that returns the same `LoadedStage` shape as the current loader: layers `ground`, `walls`, `decor`, `above`, object layer `objects` (names in docs/TILED_GUIDE.md). The `walls` layer collides through an Arcade tilemap layer collider (`setCollisionByExclusion([-1])`), and `SoulBoltPool` must accept that collider target, not only a static group. The `above` layer draws over the player (depth above the king). The stage data file points to the map file and the tileset image keys.
3. Load the designer's stage1 map and check: spawn, key, gate, hero zone, hero spawn, point marker, Mira.

Done when: stage 1 plays on the Tiled map with real sprites and tiles.

## Task 2.9 Wrap-up

1. Update PROGRESS.md (short), README (how to play stage 1), CREDITS (all assets used).
2. A full play-through timed by the human: arrive to map screen. Target about 120 s for a skilled player; hard limit is 4 minutes.
3. List the known problems at the end of PROGRESS.md.

## After Phase 2

The strong AI reviews the diff. Then Phase 3: stages 2 to 5 as data plus one new hero pattern each (Sylwen aimed arrows, Grum shockwave rings, Nerith water orbs, Cassian combined) and the Stage 3 lantern.

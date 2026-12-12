# Progress

Last updated: Saturday 12 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-1-core`
Current plan: `docs/plans/phase-0-1.md`

Branch update after Task 0.4: `phase-0-setup` was merged into `main` (fast-forward) and both were pushed. Work continues on `main`; the next phase branch will be `phase-1-core`.
Branch update after Task 1.1: `phase-1-core` was created from `main` and the placeholder textures are the first commit on it.

## Where we are

**Phase 1 (Core engine) is code-complete** on `phase-1-core`: the king walks and collides, the soul bolt fires from a fixed pool, hearts/damage/invulnerability work with the HUD, all text comes from keys in English and Arabic (`L` switches), the dialogue box works in both languages (the Day-1 Arabic test passes), and you can talk to Mira. `?debug` adds the overlay and the hotkeys; a normal load has none of it. What is left is the human's step: merge `phase-1-core` into `main`, push, and check the Vercel link.

Update after Task 0.3: Phaser is now bootstrapped (game config, BootScene, StageScene, UIScene). The world shows a code-drawn dark green placeholder at zoom 4 and the UI shows the white Cairo-bold "Eye of Truth" label. Still no gameplay code.

Update after Task 0.4: **Phase 0 is done.** `main` and `phase-0-setup` are pushed, the project is deployed on Vercel, and the public link shows the same green screen with "Eye of Truth": https://eye-of-truth-indol.vercel.app/ . Tag `phase-0-done` marks this state. Next: Phase 1.

Update after Task 1.1: Phase 1 has started on `phase-1-core`. `BootScene` now generates the placeholder textures (king, npc, hero, bolt, floor, wall, hearts) from code before starting the stage. The screen itself is still the green placeholder until Task 1.4 adds the test room.

Update after Task 1.2: `src/systems/InputSystem.ts` is ready: WASD/arrows movement with length-1 diagonals, Space held, E pressed, Esc pressed, and an `enabled` flag that disables movement and attack. It is not wired into `StageScene` yet; Task 1.5 creates it for the king.

Update after Task 1.3: the debug system is ready. A page loaded with `?debug` gets a top-right overlay (FPS, active bolts, registered hotkeys), a hotkey registry, and Arcade Physics hitbox drawing on the Stage scene. A normal load has none of these.

Update after Task 1.4: the test room is built from data. `src/data/stages/test_room.json` describes a 40x23 room; `StageLoader` builds the repeating floor, one static wall tile per wall cell, and returns the king spawn (world pixels) and the NPC list. `StageScene` sets physics and camera bounds to the room size and centres the camera until Task 1.5 makes it follow the king.

Update after Task 1.5: **the king walks.** `King` (Arcade sprite, `king` texture) spawns at the data spawn, moves by velocity from `InputSystem` at `KING_SPEED` (diagonals single-speed), collides with walls and world bounds, remembers `facing`, and the main camera follows with a gentle lerp at `roundPixels`, clamped to the room. One deviation, approved by the human mid-task: wall collision bodies are now merged per wall rectangle inside `StageLoader` (see Task 1.5 below) so diagonal wall-sliding does not wedge on tile seams.

Update after Task 1.6: **the soul bolt fires.** A fixed pool of 20 bolts is made at boot; holding Space fires along the king's `facing` at a 300 ms interval, and bolts return to the pool on wall impact or after 1200 ms. The debug overlay shows the live active-bolt count. Next: hearts (Task 1.7).

Update after Task 1.7: **hearts work and are shown.** The king starts with 5 hearts, takes one hit per 800 ms window, blinks while invulnerable and emits `hearts-changed` / `player-died` on the Stage scene. `UIScene` draws scaled heart icons at the top left and a temporary centred "DEAD" at zero hearts. Debug `K` damages and `H` restores. Next: I18n (Task 1.8).

Update after Task 1.8: **all UI text now comes from keys.** `I18n.t()` reads the provided JSON files, `L` toggles English/Arabic, and the title switches without a reload (`language-changed`). Arabic glyphs render correctly in the canvas. Next: the dialogue box and the Day-1 Arabic wrap test (Task 1.9).

Update after Task 1.9: **the dialogue box works in both languages, so the Day-1 Arabic test passes.** `T` starts Sir Cassian's five lines; the text types at `TYPEWRITER_CPS`, E or Space reveals the rest and then advances, and the king cannot move or shoot while the box is open. English is left aligned; Arabic is `rtl` with `align: 'right'`, origin `(1, 0)` at the panel's right edge and advanced word wrap — the letters connect, the order is right to left, and `hero5.2` wraps into two lines. No HTML overlay is needed. Next: talking to an NPC (Task 1.10).

Update after Task 1.10: **you can talk to Mira.** `StageLoader` now creates one `Npc` per entry in the stage data, and walking within `INTERACT_RANGE` of her shows a small "Talk: E" hint above her head. Pressing E starts her two lines from the stage data; the hint hides while a box is open and no second conversation can start. `InputSystem` is now the only reader of the keyboard, so one press can no longer both open a box and skip its first line. Next: Task 1.11 (wrap-up).

Update after Task 1.11: **Phase 1 is finished.** `CREDITS.md` now credits Phaser (MIT) next to Cairo and says no art or audio has been added yet, `README.md` explains what the game is, how to run it, the `?debug` URL and the controls, and this file has had its final pass. `src/` has no `console.log` and no leftover test code (the only `console.warn` is the deliberate debug-only missing-key warning in `I18n`). `npm run build` passes. What remains is the human's merge/push/deploy step.

## Done

- All project docs are in the repo: `GAME_DESIGN.md`, `TEXTS.md`, `ROADMAP.md`, `ART_BRIEF.md`, `TILED_GUIDE.md`, `plans/phase-0-1.md`.
- English and Arabic text files are in `src/data/text/en.json` and `ar.json` (provided; do not hand-edit).
- Git repository is on GitHub (`origin` = https://github.com/talbiamin20/eye-of-truth.git).
- Commits:
  - `c050e5c` chore: initial import of Eye of Truth project (pushed to `origin/main`)
  - `856bb0e` chore: add project docs (local `main`)
  - `71e060f` chore: clean Vite template (`phase-0-setup`)
  - `3e6d569` feat: add central config and Cairo font dependency (`phase-0-setup`)
  - `465f8e9` chore: log task 0.2 status in progress (`phase-0-setup`)
  - `d9677ad` feat: boot Phaser with three scene shells (`phase-0-setup`, then merged into `main`)
  - `7ff6b4f` feat: add placeholder textures (`phase-1-core`)
  - `ddfed29` feat: add input system (`phase-1-core`)
- Task 0.1 done:
  - Vite starter code and template assets removed.
  - `index.html` = title "Eye of Truth" + empty `#game` div, no favicon.
  - `src/main.ts` = only the CSS import.
  - `src/style.css` = black full-screen page, no margin, no scrolling.
  - `tsconfig.json` has `"strict": true`; all other flags kept.
  - Deleted `src/counter.ts`, `src/assets/*`, `public/favicon.svg`, `public/icons.svg`.
- `npm run build` passes.
- `AGENTS.md` has a Clarifications section with the six locked answers.
- Task 0.2 done:
  - `@fontsource/cairo` installed at exact version `5.3.1` (only approved font dependency).
  - `src/config.ts` contains every starting value from the plan (screen, zoom, tile size, king, bolt, typewriter, interact range) as named constants with short comments.
  - `CREDITS.md` has the Cairo row (author, SIL OFL 1.1, source, files used) as required by `AGENTS.md`.
- Task 0.3 done:
  - `src/main.ts` creates the Phaser 4 game: 1280x720, `Phaser.Scale.FIT` + `CENTER_BOTH`, parent `game`, `render.smoothPixelArt: true`, Arcade Physics with zero gravity and debug off, scenes `[BootScene, StageScene, UIScene]`.
  - Cairo CSS imported for Latin and Arabic, weights 400 and 700; the build emits the four woff/woff2 subsets.
  - `BootScene` waits for `document.fonts.load` on a regular Latin sample, a bold Latin sample and an Arabic sample before starting `StageScene`.
  - `StageScene` draws a large code-drawn dark green rectangle (`0x1e3b26`), sets the main camera zoom to `WORLD_ZOOM` (4) and launches `UIScene`.
  - `UIScene` shows "Eye of Truth" at integer position (16, 16), Cairo bold, white, origin (0, 0).
  - Smoke-tested with headless Edge on the dev server: canvas is 1280x720, CSS-scaled to a 16:9 750x421.875 box and vertically centered; screenshot center pixel is exactly `0x1e3b26`; white title pixels present; no page console errors.
- Task 0.4 done (human steps + one merge by the coder AI):
  - `.gitignore` contains `node_modules` and `dist`.
  - `phase-0-setup` merged fast-forward into `main`; both branches pushed to `origin`.
  - Deployed on Vercel from `main` (Vite project; the human set up the project).
  - Public link checked by the human and works: https://eye-of-truth-indol.vercel.app/ — green world with "Eye of Truth", 16:9 with black bars.
  - Tag `phase-0-done` created and pushed on the commit that records this state.
- Task 1.1 done:
  - `src/systems/PlaceholderTextures.ts` generates all eight textures by code with `scene.make.graphics()` + `generateTexture`, then destroys the Graphics objects. A texture that already exists is skipped so a scene restart is safe.
  - Textures: `king` 12x14 (purple body, 3 px yellow top stripe), `npc` 12x14 orange, `hero` 14x16 red, `bolt` 6x6 cyan pixel circle, `floor` 16x16 dark green with a 2x2 lighter dot, `wall` 16x16 gray with a 1 px darker border, `heart_full` 8x8 filled red heart, `heart_empty` 8x8 1 px red heart outline.
  - `BootScene.create()` calls `createPlaceholderTextures(this)` before loading fonts and starting the stage.
  - Checked in headless Edge with a temporary row in `StageScene`: every texture had the exact planned size, no missing-texture warnings, colors correct. The temporary row and debug handle were removed afterwards.
  - `npm run build` passes.
- Task 1.2 done:
  - Added `src/systems/InputSystem.ts`. The constructor takes a Scene and creates the arrow cursors, W/A/S/D keys, E and Esc keys through Phaser's keyboard plugin.
  - `getMove()` returns a reused `Vector2` with length 0 or 1; diagonal input is normalized. Opposite keys cancel. `enabled = false` returns `(0, 0)`.
  - `attackHeld()` uses the held Space key and is also gated by `enabled`. `interactPressed()` and `pausePressed()` use `JustDown`, so they are true once per press.
  - Checked in headless Edge with temporary UI text: W+D and Up+Right both gave `(0.71, -0.71)` with length `1.00`; Space gave attack true; `enabled = false` zeroed movement and attack; E and Esc each registered one press. The temporary UI text and debug globals were removed afterwards.
  - `npm run build` passes.
  - Next action: Task 1.3 (debug system).
- Task 1.3 done:
  - Added `src/systems/Debug.ts` with the exported `Debug` object. `Debug.active` is true only when the URL contains `?debug`; in a normal load `addHotkey()` and `update()` do nothing.
  - `Debug.addHotkey(keyName, label, callback)` registers a debug-only hotkey through the UIScene keyboard and builds the overlay list (`FPS`, `Bolts`, `Hotkeys`). `Debug.setActiveBolts(count)` is the hook Task 1.6 will use; it shows 0 until then.
  - `Debug.init(scene)` also creates the Arcade Physics debug graphic on the Stage scene (`createDebugGraphic()`), so hitboxes draw only in debug mode.
  - `UIScene` creates the top-right overlay only in debug mode: Cairo 16px white text on a semi-transparent black panel, refreshed every 250 ms. Its `update()` polls the hotkeys; UIScene removes its own input listeners on shutdown through Phaser's scene systems.
  - Checked in headless Edge with a temporary test hook: normal URL showed only the title, `drawDebug` false, no graphics object, and pressing K did nothing. `?debug` showed `FPS / Bolts / Hotkeys`, `drawDebug` true, a graphics object, and K fired exactly once. No page errors apart from the expected `/favicon.ico` 404 (the favicon is intentionally removed).
  - `npm run build` passes.
  - Next action: Task 1.4 (test room from data and stage loader).
- Task 1.4 done:
  - Added `src/data/stages/test_room.json` with exactly the plan's shape: `id`, `mode`, `size` 40x23, the seven wall rectangles, the king spawn at tile (4, 11), and Mira with her two dialogue lines.
  - Added `src/systems/StageLoader.ts`: `loadStage(scene, data)` builds one `TileSprite` floor over the whole room, one static wall tile per cell of every wall rectangle, and returns `{ widthPx, heightPx, walls, kingSpawn, npcs }`. Spawn and NPC positions stay in tile coordinates in the data; the king spawn is returned in world pixels (tile centre).
  - `StageScene` loads the test room through the loader, sets physics world bounds and camera bounds to the room size in world pixels (640x368), sets zoom 4 from config, centres the camera, and launches `UIScene`. The JSON is imported as raw text (`?raw`) and parsed once in `create()`; `StageLoader` owns the `StageData` shape.
  - Checked in headless Edge: the room is visible at zoom 4 — repeating floor tiles and the three inner wall blocks (3x3, 4x2, 2x6); the border walls are outside the first view because the room is larger than the screen. With `?debug` the wall hitboxes draw around every wall tile. No JavaScript errors (only the expected `/favicon.ico` 404).
  - Data-driven check: temporarily added a 6x2 wall rectangle to the JSON, reloaded, and the new block appeared with no code change. The temporary rectangle was removed afterwards.
  - `npm run build` passes.
  - Next action: Task 1.5 (the king).
- Task 1.5 done:
  - Added `src/entities/King.ts`: `King extends Phaser.Physics.Arcade.Sprite` with the `king` texture, registered with `scene.add.existing` + `scene.physics.add.existing` in its constructor and `setCollideWorldBounds(true)`. `updateMovement()` sets velocity from `InputSystem.getMove()` times `KING_SPEED` every frame (called by `StageScene.update()`); movement by velocity, so Arcade handles the delta time and wall separation. `facing` is a public readonly unit `Vector2`, default down (0, 1), copied (not aliased) from the last non-zero move vector.
  - `StageScene` creates the `InputSystem` (Task 1.2's system is now wired in), creates the king at `stage.kingSpawn`, adds the king/walls collider, and follows the king with `cameras.main.startFollow(king, true, 0.1, 0.1)`: `roundPixels=true` per the cameras skill (startFollow otherwise resets it to false), lerp 0.1 as a local `CAMERA_FOLLOW_LERP` constant in `StageScene.ts` (presentation tuning, same precedent as the debug overlay refresh in `Debug.ts`). Camera and physics bounds stay at the room size; the old centre-once call is gone.
  - Deviation approved by the human during the task: `StageLoader` now draws the wall tile images as before (visuals and returned `walls` StaticGroup unchanged) but gives each wall *rectangle* one merged invisible static body (`walls.create(...).setDisplaySize(...).refreshBody().setVisible(false)`, the physics-arcade skill pattern) instead of one body per tile. Per-tile bodies wedge diagonal wall-sliding at tile seams: measured in headless Edge, the king froze at (22, 55) against a flat wall with keys held and a spurious `blocked.up`, because Arcade's Y-first separation (zero gravity) cancels tangential movement at every seam. Merged bodies remove the seams; `?debug` hitboxes now show one rectangle per wall rectangle.
  - Checked in headless Edge via CDP key events with a temporary handle (removed afterwards): 23/23 checks pass. Spawn (72, 184), facing down, zoom 4, `roundPixels` on, worldView 320x180 inside the room. Straight and diagonal velocities are magnitude 72 (diagonal components ±50.9); diagonal displacement ratio 0.85 over equal 1.2 s holds (endpoint timing noise in the harness). Walls stop the king at x=22 / x=618 / y=23 / y=345 at the four borders; holding diagonal into the left wall slides up into the top-left corner (22, 23) instead of wedging. Camera `worldView` stays inside 640x368 at every corner. No page errors except the expected `/favicon.ico` 404.
  - `npm run build` passes. A final headless screenshot without the temporary handle shows the king at spawn, camera clamped to the room, merged hitboxes in `?debug`.
  - Next action: Task 1.6 (the soul bolt).
- Task 1.6 done:
  - Added `src/entities/SoulBolt.ts` with `SoulBoltPool`: a `Phaser.Physics.Arcade.Group` with `defaultKey: 'bolt'`, `maxSize: BOLT_POOL_SIZE` (20) and `allowGravity: false`. All 20 members are created once in the constructor and parked with `disableBody(true, true)`; firing uses `getFirstDead(false)` + `enableBody(...)`, so no Game Object is made during play.
  - `fire(held, x, y, facing, now)` fires at most once per `BOLT_INTERVAL_MS` (300 ms), setting velocity `facing * BOLT_SPEED` (180 world px/s). `update(now)` recycles members older than `BOLT_LIFETIME_MS` (1200 ms); the pool's collider with the stage walls recycles on impact.
  - `StageScene` now keeps the `InputSystem` reference (needed for `attackHeld()`; it also prepares Task 1.9), creates the pool with `stage.walls`, calls the pool every frame and calls `Debug.setActiveBolts(pool.countActive())`. The existing debug hook from Task 1.3 needed no change.
  - Checked in headless Edge with CDP key events and a temporary handle (removed afterwards): 16/16 checks pass — 20 members at boot, 0 active; held Space fires at 300/317 ms gaps, max 3-4 active, velocity along facing (down `(0, 180)`; diagonal `(127.3, -127.3)` from real W+D input), overlay shows a live `Bolts: 2`; a bolt fired up into the inner wall recycles after about 95 ms at y=149 (wall face 144 plus half a bolt) and never crosses it; fired right across open floor it recycles at x≈267, far from the right wall at 624, at its 1200 ms lifetime; pool total stays 20. No JS errors. A screenshot confirms cyan bolts on screen with the debug hitboxes.
  - `npm run build` passes. A final headless check of the committed code (no temporary handle) shows no JS errors.
  - Next action: Task 1.7 (hearts, damage and the heart display).
- Task 1.7 done:
  - `King` now owns `hearts` (from `KING_HEARTS`), `takeDamage(amount)` and `restoreHearts()`. A hit outside the `KING_INVULNERABLE_MS` (800 ms) window removes hearts, starts a four-cycle alpha blink tween, emits `hearts-changed(current, max)` on the Stage scene's emitter and emits `player-died` at zero. Later hits in the window (and after death) are ignored; `restoreHearts()` cancels the tween, clears invulnerability and emits the new count.
  - Debug hotkeys are registered by the king: `K` damages one heart, `H` restores all. `Debug.addHotkey` now replaces an existing registration for the same key, and `Debug.init` rebinds all hotkeys on every UI scene start, so a scene restart cannot leave stale Key objects or stack callbacks. No new hotkey API was needed.
  - `UIScene` draws five `heart_full` images (scale 3) at integer positions under the title, swaps to `heart_empty` by index, listens to `hearts-changed` and `player-died` on the Stage emitter, and removes both listeners on SHUTDOWN. At zero hearts it shows a temporary centred Cairo-bold "DEAD" text; healing hides it again. The king emits its initial full count from its constructor, which also resets the HUD after a Stage restart.
  - Read the Phaser 4.3 `events-system`, `scenes` and `tweens` skills first. Used the scene-emitter pattern from the skills (not `this.game.events`) and a local presentation-constant block in `UIScene` for heart scale/spacing, following the existing precedent for camera lerp and overlay refresh.
  - Checked in headless Edge with CDP key events and a temporary handle (removed afterwards): 24/24 checks pass — 5 full hearts at boot, one listener per event, K removes exactly one heart and shows 4 full + 1 empty, 5 rapid K presses inside 800 ms still remove only one, the king blinks and is opaque again after 800 ms, H restores all and clears invulnerability, five spaced hits produce 0 hearts and the visible "DEAD" text which H hides, UI and Stage restarts keep one listener each and still respond to exactly one heart per K press, no JS errors. Screenshots confirm the heart row and the centred "DEAD".
  - `npm run build` passes. A final headless check of the committed code (no temporary handle) in normal and `?debug` modes shows no JS errors.
  - Next action: Task 1.8 (text system, English and Arabic).
- Task 1.8 done:
  - Added `src/systems/I18n.ts` as a singleton with `t(key)`, `setLanguage('en' | 'ar')`, `getLanguage()`, `isRtl()` and `toggle()`. It imports the provided `en.json` and `ar.json` directly (bundler JSON import; no tsconfig change) and never edits them. A missing key returns `[key]`; a `console.warn` is emitted only when `Debug.active`.
  - Changing language emits `language-changed` on `I18n.events`, its own `Phaser.Events.EventEmitter` (the shared-bus pattern from the events skill). `UIScene` refreshes its title on that event and removes the listener on SHUTDOWN, so a UI restart keeps exactly one listener.
  - `UIScene` now creates its title with `I18n.t('ui.title')` (the temporary hard-coded label is gone) and registers the debug-only `L` hotkey through the existing `Debug.addHotkey` (shown as `L language` in the overlay). "DEAD" stays as the allowed temporary marker until the real death screen.
  - Checked in headless Edge with CDP key events and a temporary handle (removed afterwards): 16/16 checks pass — boot title "Eye of Truth" with language `en`/not RTL, exactly one `language-changed` listener, `L` listed once; `L` switches the title to "عين الحقيقة" with language `ar`/RTL and back; a missing key returns `[missing.test.key]` with a warning in debug mode and no warning in normal mode; a UI restart keeps one listener and the title still refreshes; normal mode has no debug overlay; no JS errors. Screenshots confirm both titles, with correctly connected Arabic glyphs.
  - `npm run build` passes. A final headless check of the committed code (no temporary handle) in normal and `?debug` modes shows no JS errors.
- Task 1.9 done:
  - Added `src/systems/DialogueBox.ts` (the conversation: typewriter, advance keys, open/closed state) and `src/systems/DialoguePanel.ts` (the visible panel and the two Text objects). Two files because one file was 246 lines, over the 200-line rule in `AGENTS.md` §5.
  - `DialoguePanel` draws a 760x190 dark panel centred at the bottom (padding 30), a bold 22px `#ffd479` speaker name and a 30px white line wrapped at 700px with `useAdvancedWrap`. English sits at the panel's left edge with origin `(0, 0)`; Arabic uses `rtl: true`, `align: 'right'` and origin `(1, 0)` at the right edge, as the plan prescribes.
  - `DialogueBox.start(lines)` takes `{ speaker, text }` keys, shows one line at a time through `I18n.t`, reveals it at `TYPEWRITER_CPS` by elapsed delta (not per frame), reveals the rest of the line on the first E or Space, advances on the next, and closes after the last line. It emits `opened` and `closed` on its own emitter.
  - `UIScene` creates the box, forwards `opened`/`closed` to the Stage scene's emitter as `dialogue-started`/`dialogue-finished`, refreshes the box on `language-changed`, closes it on SHUTDOWN, and registers the debug `T` hotkey with the five Cassian lines (`hero5.1`-`hero5.5`, speakers `name.cassian`/`name.king`).
  - `StageScene` listens for the two dialogue events on its own emitter and sets `InputSystem.enabled`; it removes both listeners on SHUTDOWN.
  - Arabic direction: Phaser runs its RTL setup (hidden DOM canvas, `originX = 1`, canvas direction) only in the `Text` constructor, so `setStyle({ rtl })` or `setRTL()` after creation is not enough. A language change therefore rebuilds the two Text objects and re-shows the current line with the same reveal progress.
  - Checked in headless Edge via CDP with a temporary handle (removed afterwards): 38/38 checks pass — closed at boot with input on; `T` opens with the Cassian speaker and locks input; typewriter measured at 37 cps of game time (target 40); one press reveals the whole line; E and Space both advance; speakers alternate correctly; the king does not move while open and moves again after the last line; the box closes and input returns; Arabic reports `rtl`, `align: right`, origin 1, canvas direction `rtl`, the speaker name in Arabic, and `hero5.2` wrapping into exactly 2 lines with the text inside the panel; switching language mid-dialogue rebuilds left-aligned text and keeps the speaker and progress; a UI restart keeps one listener per event; no page errors. Screenshots confirm both languages and the wrap.
  - Found and fixed a real bug: Phaser's scene plugins subscribe to `SHUTDOWN` at boot, before `create`, so the display list (and the panel) is already destroyed when a scene's own SHUTDOWN handler runs. Reading "is it open" from the panel made `close()` do nothing, which left `InputSystem.enabled` false forever after a UI restart mid-dialogue. The box now owns an `open` flag instead of asking the panel.
  - `npm run build` passes. A final headless check of the committed code (no temporary handle) in normal and `?debug` modes shows no page errors.
  - Next action: Task 1.10 (talking to an NPC).
- Task 1.10 done:
  - Added `src/entities/Npc.ts` (19 lines): a plain `Phaser.GameObjects.Sprite` on the `npc` texture that carries the `npcId` and the `dialogue` lines straight from the stage data. No physics body — interaction is distance-based, as Task 1.5 already does for walls.
  - `StageLoader` now maps `data.npcs` to real `Npc` objects at the tile centre (`x * TILE_SIZE + TILE_SIZE / 2`), so `LoadedStage.npcs` changed from raw data to entities and the loader owns the conversion. `StageScene` stores that list.
  - Added `src/systems/InteractHint.ts` (79 lines): a Cairo 14px "Talk: E" label (`I18n.t('tut.talk')`) on a translucent black pad, origin `(0.5, 1)`, hidden by default. It lives in `UIScene` so the text stays at zoom 1 and sharp, and converts the NPC's world position with `world.cameras.main.worldView` and `zoom` every frame.
  - `StageScene.updateInteraction()` finds the nearest NPC within `INTERACT_RANGE` (nearest wins when two overlap), emits `npc-hint-changed` only when the target actually changes, and emits `dialogue-requested` with the NPC's lines on E. While a box is open it emits `dialogue-advance` instead and never starts a second conversation.
  - `UIScene` creates the hint, forwards `dialogue-requested` → `dialogue.start(lines)`, `dialogue-advance` → `dialogue.advance()`, `npc-hint-changed` → `hint.setTarget(...)`, and hides the hint while the box is open. All listeners are removed on SHUTDOWN, and the hint rebuilds its Text on `language-changed` (RTL is constructor-only, same reason as Task 1.9).
  - `InputSystem.attackPressed()` was added so the scene can read Space once per frame (Space advances dialogue, it is not an attack while a box is open).
  - Found and fixed a real bug: the press that opened a box also skipped its first line, and the press that closed a box immediately reopened it. Both `UIScene` (the box reading E/Space from its own keyboard plugin) and `StageScene` (`InputSystem`) were reading the same physical keys one frame apart — traced as `advance 4228` then `E-read 4228 dlgOpen=true`, and `finished 4628` then `REQUEST 4645`. `DialogueBox` no longer touches the keyboard at all: it exposes a public `advance()`, `StageScene` reads E and Space once per frame and emits either `dialogue-advance` or `dialogue-requested`, and `UIScene` only forwards. One owner per key removed the race.
  - Found and fixed a visual bug: a brown square appeared inside the dialogue panel. It was Mira's sprite showing through the 78%-alpha panel while she stood behind the box (she sits at tile (10, 15), directly behind the bottom panel). The panel is now opaque (`PANEL_FILL_ALPHA = 1`) with a note saying why.
  - Checked in headless Edge via CDP with a temporary handle (removed afterwards): 30/30 checks pass — one `npc` sprite at the data position, no hint out of range, the hint appears exactly over the NPC (hint x equals the NPC's screen x, 34 px above its centre) inside the range and disappears when walking away, E out of range does nothing and is not buffered, E in range opens Mira's dialogue at line 0 with input locked, the hint hides while open, the press that opens does not skip line 1, E and Space both advance, the box closes after line 2, input returns, the hint reappears, and E can reopen; no page errors. Screenshots confirm the hint and the dialogue with Mira.
  - `npm run build` passes. A final headless check of the committed code (no temporary handle) in normal and `?debug` modes shows no page errors.
  - Next action: Task 1.11 (wrap-up: `CREDITS.md`, `README.md`, final `PROGRESS.md` pass).
- Task 1.11 done:
  - `CREDITS.md`: the Cairo row was already there from Task 0.2; added the line "Built with **Phaser (MIT)**", an "Engine and libraries" row for Phaser 4.3.0 (author, MIT, https://phaser.io), and a short "Art and audio" section stating that nothing external exists yet because every sprite is a code-drawn placeholder. The in-game Credits screen required by the competition rules is still a later task.
  - `README.md`: two lines on what the game is, `npm install` / `npm run dev`, `npm run build` / `npm run preview`, the `?debug` URL with the four hotkeys (K damage, H heal, L language, T test dialogue), the controls table (WASD/arrows, Space, E, Esc), and a pointer to the docs and `CREDITS.md`.
  - `src/` audit: no `console.log`, no temporary handles or test rows left. The only console call is the intentional `console.warn` for a missing I18n key, which fires only in debug mode (Task 1.8). The only remaining hard-coded visible string is the allowed temporary "DEAD" marker in `UIScene` (its comment says it is replaced by the real Death screen). Every source file is under 200 lines (largest: `UIScene.ts` 184).
  - `npm run build` passes (same expected "chunk larger than 500 kB" warning from Phaser).
  - Re-checked the running dev server in headless Edge in both modes: canvas 1280x720, room + king + Mira + hearts visible, `?debug` shows `FPS 58 / Bolts 0 / Hotkeys: K damage | H heal | T dialogue | L language` with wall hitboxes, a normal load shows neither overlay nor hitboxes. No page errors in either mode except the expected `/favicon.ico` 404.
  - Next action: human merges `phase-1-core` into `main`, pushes, checks the Vercel link, tags `phase-1-done`; then Phase 2 gets its own plan file.

## Next

- **Human step:** merge `phase-1-core` into `main` (fast-forward, as in Phase 0), push both, confirm https://eye-of-truth-indol.vercel.app/ shows the current build, and tag `phase-1-done`.
- Then Phase 2 (stages): a new plan file in `docs/plans/` written against `docs/GAME_DESIGN.md` and `docs/ROADMAP.md`. It must start with the Tiled loader (`public/assets/levels/stage1.json` … `stage5.json`), which has to keep one physics body per solid region rather than one per tile (see the Task 1.5 note), and keep `LoadedStage.npcs` as `Npc[]`.
- Still missing before submission (all later phases): title screen, settings menu, death screen, world map, the five stages, heroes, key/lantern items, audio, ending, credits screen, real art, and the video preview.

## Known problems / notes

- Task 0.1 visual check is pending: run `npm run dev` and confirm a black page, tab title "Eye of Truth", no console errors. The automated check was inconclusive; `npm run build` passes.
- Not pushed yet: local `main` and `phase-0-setup` are ahead of `origin/main`. Task 0.4 is the push/deploy step.
- Font files are installed but not imported yet; the CSS imports and the real font-load check happen in Task 0.3.
- Arabic rendering in the Phaser canvas has not been tested yet; the Day-1 test is Task 1.9.
- No game art or audio yet; only code-drawn placeholders are allowed. No external asset has been added, so `CREDITS.md` is still a template.
- GDD section 13 still calls the Arabic title "عين الحقيقة" a proposal, while `TEXTS.md` and the JSONs already use it. Needs human confirmation.
- Title is locked as "Eye of Truth" / "عين الحقيقة".
- Fixed tech decisions are in `AGENTS.md` and the plan: 1280x720 FIT, `smoothPixelArt`, world zoom 4, UIScene zoom 1, Cairo font.
- Update after Task 0.3: font files are now imported and loaded before the first text, so the earlier "not imported yet" note is historical.
- Update after Task 0.3: the manual resize check (16:9, centered, black bars, sharp text) still needs the human's eyes; the headless smoke test confirmed the canvas size, centering, placeholder color and title pixels only.
- `npm run build` prints a Vite warning that the Phaser chunk is larger than 500 kB. This is expected (Phaser is ~1.5 MB) and not an error; code splitting is not needed for this project.
- Task 0.3 has no automated test for the Cairo font actually being used (versus a fallback); the visual check and the later Arabic test will confirm it.
- Update after Task 0.4: the earlier "not pushed yet" note is historical — `main` and `phase-0-setup` are pushed and `main` is deployed on Vercel.
- Update after Task 0.4: Task 0.1/0.3 visual checks passed on the human's screen (green page, sharp title, 16:9 centered) and on the public link.
- No known bugs at the end of Phase 0. The only open item is the Arabic title confirmation in GDD section 13 (see above).
- Update after Task 1.1: the placeholder textures are deliberately crude code-drawn shapes; they are stand-ins, not final art. `floor` is the same green as the current `StageScene` background, so only its lighter dot is visible as a tile marker.
- Update after Task 1.1: branch `phase-1-core` exists locally only; it has not been pushed to `origin` yet.
- Update after Task 1.2: `phase-1-core` was pushed to `origin` before Task 1.2 started, so the earlier "local only" note is historical.
- Update after Task 1.2: `InputSystem` is not created by any scene in the committed code yet; Task 1.5 wires it into `StageScene`. Until then the game still boots and behaves exactly as after Task 1.1.
- No known bugs at the end of Task 1.2.
- Update after Task 1.3: the hotkey list is empty until later tasks register keys (Task 1.6 sets the bolt count; Tasks 1.7, 1.8 and 1.9 add K/H, L and T). The overlay is still complete because it always shows FPS and bolts and says "Hotkeys: none" when the registry is empty.
- Update after Task 1.3: there are no physics bodies yet, so the hitbox graphic is created but draws nothing until Task 1.4 adds walls and Task 1.5 adds the king.
- Update after Task 1.3: the browser logs a 404 for `/favicon.ico`. This is expected: Task 0.1 removed the favicon on purpose and no new one has been added.
- No known bugs at the end of Task 1.3.
- Update after Task 1.4: the king spawn and the NPC list are returned by the loader but not drawn yet. Task 1.5 places the king; Task 1.10 places Mira.
- Update after Task 1.4: the room is 640x368 world pixels and the screen shows 320x180, so only the middle of the room is visible at first. The border walls are present (their hitboxes show in `?debug` when the camera reaches them); Task 1.5's camera follow makes the whole room reachable on screen.
- Update after Task 1.4: corner tiles are created twice because the border rectangles overlap at the corners (for example the top row and the left column share the corner tile). This is harmless for a test room; a future loader pass could deduplicate if it ever matters.
- No known bugs at the end of Task 1.4.
- Update after Task 1.5: the Task 1.4 "one static wall tile per wall cell" note is historical. Since Task 1.5 the loader draws one image per tile but creates one merged static body per wall rectangle (human-approved deviation; public behavior of `loadStage` is unchanged). Overlapping border rectangles now also overlap as bodies at the corners, which is harmless. If the Phase 2 Tiled loader replaces this, it should keep one body per solid region (or a tilemap layer), not one body per tile, or diagonal sliding will wedge on seams again.
- Update after Task 1.5: `StageScene` does not keep a field for the `InputSystem`; it creates it, hands it to the `King`, and the king keeps the reference. Task 1.9 (dialogue disabling input) will need the scene to reach `enabled`, so that task should store the reference in `StageScene` then.
- Update after Task 1.5: `King.facing` copies the last non-zero input vector. Releasing two movement keys one after the other briefly updates facing to the remaining single direction; this is the release order, not a bug, and the bolt only fires while moving/holding Space.
- Update after Task 1.5: the camera lerp (0.1) is a named constant in `StageScene.ts`, not in `config.ts`, because it is presentation smoothing rather than a balance number (same treatment as the debug overlay refresh). Move it to `config.ts` only if the team wants it tunable beside the balance numbers.
- Update after Task 1.5: headless Edge rendering ran at roughly 42-60 FPS (software rendering); speeds were verified from velocities and positions, not frame counts. The smooth/no-jitter feel at zoom 4 with `roundPixels` still wants the human's eyes on a real GPU.
- No known bugs at the end of Task 1.5. The king has no hearts yet (Task 1.7) and Mira is not placed yet (Task 1.10); the spawn and NPC list from the loader are unchanged.
- Update after Task 1.6: the Task 1.5 note that `StageScene` does not keep an `InputSystem` field is historical. Task 1.6 stores it so the scene can read `attackHeld()`; Task 1.9 can now reach `enabled` for dialogue through that same field.
- Update after Task 1.6: `SoulBoltPool` owns its wall collider, so `StageScene` only passes `stage.walls` to its constructor. Phase 2 stages should pass the correct walls group for that stage; the pool itself knows nothing about stage data.
- Update after Task 1.6: bolts fire from the king's centre with no spawn offset. At 180 px/s they leave the king's 12x14 body in about two frames, so no muzzle offset was needed. If the team wants one, add a number to `config.ts` instead of a literal in the pool.
- Update after Task 1.6: bolts do not damage anything yet — there are no heroes in the test room. `BOLT_DAMAGE` is defined in `config.ts` and unused until heroes arrive in Phase 2.
- Update after Task 1.6: the debug overlay can lag the live bolt count by up to 250 ms because it refreshes on a timer (Task 1.3 design). The count itself is updated every frame.
- No known bugs at the end of Task 1.6.
- Update after Task 1.7: the Task 1.3 note about "hotkeys" is outdated — K/H are now registered, and the overlay lists `K damage | H heal`. L and T arrive in Tasks 1.8 and 1.9.
- Update after Task 1.7: `Debug.init` used to skip work when it saw the same UIScene instance, which left hotkeys bound to Key objects from a previous scene start. It now rebinds keys on every start; this was found and fixed during the Task 1.7 restart test.
- Update after Task 1.7: HUD sizes (heart scale 3, spacing 30, margins) are local presentation constants in `UIScene`, like the camera lerp and overlay refresh, not balance numbers. Move them to `config.ts` only if the team wants them tunable there.
- Update after Task 1.7: "DEAD" is the allowed temporary hard-coded marker. The king is not frozen at zero hearts and there is no Retry/Title screen yet; the real Death screen is a later task. Bolts fired before death keep flying until wall/lifetime recycle.
- Update after Task 1.7: `hearts-changed` and `player-died` are emitted on the Stage scene's own emitter, so a UIScene must remove its listeners on SHUTDOWN. `Debug`'s hotkeys are global to the game, so their callbacks are replaced (not duplicated) on scene restart.
- No known bugs at the end of Task 1.7.
- Update after Task 1.8: the Task 1.7 note that "L and T arrive in Tasks 1.8 and 1.9" is now half historical — L exists; T is still Task 1.9. The overlay lists `K damage | H heal | L language`.
- Update after Task 1.8: the earlier "Arabic rendering has not been tested" note is historical. The Arabic title rendered with connected glyphs in the canvas during Task 1.8; the full dialogue typewriter + advanced word-wrap test is still Task 1.9 (and is the Day-1 test under AGENTS.md).
- Update after Task 1.8: language is in-memory only and defaults to `en` on every boot. A Settings language switch (Phase 2) can call `I18n.setLanguage`; persistence is not in this task.
- Update after Task 1.8: `I18n.events` is a module-level emitter used as a shared bus. Any UI that shows translated text must listen for `language-changed` and remove its listener on SHUTDOWN, like `UIScene` does.
- Update after Task 1.8: the temporary allowed text is now only "DEAD" (the title uses `I18n.t('ui.title')`). Debug overlay text remains exempt.
- No known bugs at the end of Task 1.8.
- Update after Task 1.9: **the Day-1 Arabic test passes in the canvas**, so the HTML text overlay fallback in `docs/GAME_DESIGN.md` is not needed for dialogue. Do not switch techniques without the human's decision.
- Update after Task 1.9: `DialogueBox` reads E and Space through the UI scene's own keyboard plugin, separate from the Stage's `InputSystem` keys. Both scenes see the same physical press; `InputSystem.enabled` is what stops the king from acting on it.
- Update after Task 1.9: the box ignores advance input on the frame it opened, so a press that starts a conversation cannot skip the first line. Task 1.10 must still refuse to start an NPC dialogue while `dialogue.isOpen()`.
- Update after Task 1.9: the panel is 760 px wide with a 700 px text column at 30 px Cairo, chosen so `hero5.2` wraps into exactly two lines in English and Arabic (Arabic is about 76% of the English width). Changing the font size or the panel width changes that wrap; re-check both languages if either changes.
- Update after Task 1.9: the typewriter is delta-based and measured at 37-40 cps in game time; wall-clock measurement in a headless browser reads lower because slow frames are clamped.
- Update after Task 1.9: Phaser destroys a scene's display list before the scene's own SHUTDOWN listeners run (plugins subscribe first). Anything that must run at shutdown has to read its own state, not the display objects.
- Update after Task 1.9: dialogue lines for NPCs already exist in the stage data (`npcs[].dialogue` in `test_room.json`), but nothing reads them yet; Task 1.10 does.
- No known bugs at the end of Task 1.9.
- Update after Task 1.10: the Task 1.9 notes about the box reading E/Space "through the UI scene's own keyboard plugin" and about ignoring input "on the frame it opened" are both historical. Since Task 1.10 `InputSystem` is the only keyboard reader and `DialogueBox` has no keys at all; the open/advance/reopen race is fixed at the source instead of being guarded with a timer.
- Update after Task 1.10: `LoadedStage.npcs` is now `Npc[]`, not the raw JSON entries. Phase 2's Tiled loader should keep that contract (or change both sides in the same commit) so `StageScene` keeps working.
- Update after Task 1.10: NPCs have no physics body and no collision, so the king walks through Mira. That matches the design (NPCs are talkable, not obstacles); add a body only if the GDD asks for it.
- Update after Task 1.10: the hint is positioned from the camera's `worldView` each frame, so while the camera lerps it can trail the NPC by up to ~3 px during fast movement. Not worth a fix at this speed; a `camera.matrix` transform would remove it if the team ever cares.
- Update after Task 1.10: the hint text is `tut.talk` ("Talk: E"). It is the only hint key in `TEXTS.md`; if more interaction prompts appear later they need new keys from the human, not strings in code.
- Update after Task 1.10: the dialogue panel is fully opaque on purpose. A translucent panel let the world (and an NPC standing behind it) show through as a brown square inside the box. If the art pass wants transparency, the fix is a solid backing shape behind the text, not a lower alpha.
- No known bugs at the end of Task 1.10.
- Update after Task 1.11: **Phase 1 is code-complete.** The only open Phase 1 item is the human's merge → push → Vercel check → tag `phase-1-done`.
- Update after Task 1.11: the allowed temporary visible string is still "DEAD" (`UIScene`, 64 px Cairo bold, centred). The real death screen replaces it in a later phase; do not remove it before that screen exists, or death shows nothing.
- Update after Task 1.11: `Esc` is read by `InputSystem.pausePressed()` but nothing consumes it yet — there is no pause menu. That is a later task, not a bug.
- Update after Task 1.11: the competition rules require a **Credits screen inside the game** in addition to `CREDITS.md`. `CREDITS.md` is complete; the screen itself does not exist yet and must be added before submission.
- Update after Task 1.11: `README.md` was written for a fresh clone. It has not been tested from a real clean checkout (no `node_modules`); `npm install` + `npm run dev` is the same path the current working copy uses.
- Update after Task 1.11: in `npm run dev` a small round "?" button appears at the bottom left. It is the Vite devtools launcher (`vite.config.ts` has `devtools.apply: 'serve'`), so it exists only on the dev server and never in the production build or on Vercel.
- Update after Task 1.11: every remaining visible string must come from `I18n`; if Phase 2 needs new text (pause menu, death screen, credits), the keys have to be added to `docs/TEXTS.md` and the JSON files by the human, not typed into code.

## Session log (newest last)

- Friday 11 December 2026 — Task 0.2 finished and committed as `3e6d569`:
  - Ran `npm install --save-exact @fontsource/cairo`; `dependencies` now shows `"@fontsource/cairo": "5.3.1"` (no caret or tilde, as the task requires).
  - Created `src/config.ts` with all 13 starting values (screen size, world zoom, tile size, king, bolt, typewriter, interact range) as exported named constants with short comments and section headers.
  - Added the Cairo row to `CREDITS.md` in the same commit, because `AGENTS.md` section 3 requires a font to be credited in the same commit as the dependency (this supersedes the earlier note that `CREDITS.md` "is still a template"; it is now a template plus one credit row).
  - Updated this file (Done / Next / Known problems) and re-ran `npm run build`: passes.
  - `src/config.ts` is not imported by any code yet; that starts in Task 0.3. Nothing visual has changed, the page is still the black shell from Task 0.1.
  - Next action for the coder AI: Task 0.3.
- Friday 11 December 2026 — Task 0.3 finished (commit follows this log entry):
  - Created `src/scenes/BootScene.ts`, `src/scenes/StageScene.ts`, `src/scenes/UIScene.ts`; rewrote `src/main.ts` with the game config and font CSS imports.
  - `BootScene` awaits `document.fonts.load` for regular Latin, bold Latin and Arabic samples, then starts `Stage`.
  - `StageScene` shows a large dark green rectangle, sets camera zoom 4 from `config.ts`, launches `UI`.
  - `UIScene` shows the temporary "Eye of Truth" label (Cairo bold, white, 16x16, origin 0). This hard-coded label is the allowed temporary one until `I18n.t('ui.title')` in Task 1.8.
  - Verified with `npm run build`: passes. Verified in headless Edge against `npm run dev`: canvas 1280x720 scaled to 750x421.875 (16:9) and centered, center pixel `0x1e3b26`, white title pixels found, no page console errors.
  - Font loading for bold Arabic (needed for speaker names in Task 1.9) has not been explicitly warmed up yet; only regular Arabic was tested at boot.
  - Next action: human does Task 0.4 (push, Vercel, public link, tag `phase-0-done`).
- Friday 11 December 2026 — Task 0.4 finished:
  - Checked `.gitignore`: `node_modules` and `dist` are ignored.
  - Pushed `phase-0-setup` (new remote branch) and `main` (docs commit) to GitHub.
  - Merged `phase-0-setup` fast-forward into `main`; pushed `main` at `d9677ad`.
  - Human deployed the repo on Vercel from `main` and confirmed the public link: https://eye-of-truth-indol.vercel.app/ shows the green world and "Eye of Truth", 16:9 with black bars.
  - Updated this file and created/pushed the annotated tag `phase-0-done`.
  - Next action for the coder AI: create `phase-1-core` from `main` and do Task 1.1 (placeholder textures).
- Friday 11 December 2026 — Task 1.1 finished and committed as `7ff6b4f`:
  - Created `phase-1-core` from `main`.
  - Added `src/systems/PlaceholderTextures.ts` with `createPlaceholderTextures(scene)`. It bakes the eight textures with code-drawn Graphics and skips keys that already exist.
  - `BootScene.create()` now calls the texture generator before the font loading and the stage start.
  - Added a temporary row of all textures in `StageScene`, checked it in headless Edge, then removed the row and the temporary debug handle. Verified sizes (12x14, 12x14, 14x16, 6x6, 16x16, 16x16, 8x8, 8x8), colors and transparency; no missing-texture warnings.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.2 (input system).
- Friday 11 December 2026 — Task 1.2 finished and committed as `ddfed29`:
  - Pushed `phase-1-core` to `origin` and set its upstream.
  - Added `src/systems/InputSystem.ts` with `getMove()`, `attackHeld()`, `interactPressed()`, `pausePressed()` and `enabled`.
  - Used `createCursorKeys()` for the arrow keys and Space, `addKeys('W,A,S,D')` for WASD, and `addKey` for E and Esc. `JustDown` gives once-per-press E and Esc.
  - Tested in headless Edge with temporary UIScene text: W+D and Up+Right produced `(0.71, -0.71)` and length `1.00`; Space produced attack true; disabling the system zeroed movement and attack; E and Esc each incremented once. Screenshot confirmed the text. Temporary text and globals were removed.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.3 (debug system).
- Friday 11 December 2026 — Task 1.3 finished (commit follows this log entry):
  - Added `src/systems/Debug.ts` with the `Debug` object: `active` from `?debug`, `init(scene)`, `addHotkey(key, label, callback)`, `update()`, `setActiveBolts(count)`, `getOverlayText()`. In a normal load all of it is a no-op.
  - `Debug.init` creates the Arcade Physics debug graphic on the Stage scene, because that is the scene whose world holds the bodies.
  - `UIScene` now calls `Debug.init(this)` and `Debug.update()`, and creates the top-right overlay (FPS, bolts, hotkeys) only when `Debug.active`. The overlay refreshes every 250 ms with a Scene timer.
  - Verified in headless Edge with a temporary hook, then removed it: normal URL had only the title text, `drawDebug` false, no debug graphic, and K did nothing. `?debug` showed `FPS: 50`, `Bolts: 0`, `Hotkeys: K test`, `drawDebug` true, a debug graphic, and K incremented once. Screenshot looked correct.
  - The only network error is `/favicon.ico` 404, expected because no favicon exists yet. No JavaScript errors.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.4 (test room from data and stage loader).
- Friday 11 December 2026 — Task 1.4 finished (commit follows this log entry):
  - Added `src/data/stages/test_room.json` with the exact shape from the plan (40x23 room, seven wall rectangles, king spawn at (4, 11), Mira with two dialogue lines).
  - Added `src/systems/StageLoader.ts` with `loadStage(scene, data)`: one repeating floor TileSprite, one static wall tile per wall cell, and a return value with room size in pixels, the walls group, the king spawn in world pixels, and the NPC list. It works for any stage file of this shape.
  - `StageScene` imports the JSON as raw text, parses it, loads it through the loader, sets physics and camera bounds to 640x368, zoom 4, centres the camera, and launches `UIScene`.
  - Verified in headless Edge: floor tiles and the three inner wall blocks are visible at zoom 4; `?debug` draws blue hitboxes around the wall tiles; no JavaScript errors. A temporary extra 6x2 wall rectangle in the JSON appeared on screen with no code change, then was removed.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.5 (the king).
- Friday 11 December 2026 — Task 1.5 finished (commit follows this log entry):
  - Added `src/entities/King.ts`; `StageScene` wires `InputSystem` + king + collider and follows the king (`startFollow(king, true, 0.1, 0.1)`, bounds = room, zoom 4).
  - Found while testing: with the loader's original one-body-per-tile walls, diagonal wall-sliding wedges at tile seams (king frozen at (22, 55), keys held, spurious `blocked.up`). Read Phaser 4.3.0's `World.separate`/`SeparateY` in the bundle to confirm the mechanism, stopped and asked the human (AGENTS.md §1), who chose merged bodies per wall rectangle. `StageLoader` internals changed accordingly; its public behavior is unchanged.
  - Verified in headless Edge with CDP key events and a temporary handle (removed): 23/23 checks — spawn/facing/zoom/roundPixels, straight and diagonal speed magnitude 72, walls stop the king on all four borders, diagonal-into-wall slides into the corner, camera never leaves the room. Final screenshot without the handle confirms the boot state.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.6 (the soul bolt).
- Saturday 12 December 2026 — Task 1.6 finished (commit follows this log entry):
  - Added `src/entities/SoulBolt.ts` with `SoulBoltPool`. Read the Phaser 4.3.0 `physics-arcade` and `groups-and-containers` skills first; used `physics.add.group({ defaultKey: 'bolt', maxSize: 20, allowGravity: false })`, created all 20 members in the constructor with `group.create()` + `disableBody(true, true)`, and checked the Phaser source to confirm group config defaults are applied to created members.
  - `fire()` uses `getFirstDead(false)` (never `get()`), so a full pool returns `false` instead of making a Game Object. `enableBody(true, x, y, true, true)` + `setVelocity(facing * BOLT_SPEED)` fires; `update(now)` recycles by expiry and the group/walls collider recycles on impact. The debug hook from Task 1.3 (`Debug.setActiveBolts`) was already present and needed no change.
  - `StageScene` now stores the `InputSystem` field (for `attackHeld()`; also unblocks Task 1.9's `enabled` access), constructs the pool with `stage.walls`, and drives fire/update/debug count from `update()`.
  - Verified in headless Edge with CDP key events and a temporary handle (removed afterwards): 16/16 checks — boot pool 20/0 active and overlay `Bolts: 0`; Space held gives 300/317 ms fire gaps, max 3-4 active, live overlay count, down velocity `(0, 180)` and W+D diagonal `(127.3, -127.3)`; wall hit recycles in ~95 ms at y=149 without crossing the wall face at 144; open-space bolt recycles at x≈267 at its 1200 ms lifetime; pool total 20 throughout; no JS errors. Screenshot shows cyan bolts and the live debug count.
  - Rebuilt after removing the handle and ran a final headless check of the committed code in both normal and `?debug` modes: no JS errors.
  - `npm run build` passes.
  - Next action for the coder AI: Task 1.7 (hearts, damage and the heart display).
- Saturday 12 December 2026 — Task 1.7 finished (commit follows this log entry):
  - Read the Phaser 4.3.0 `events-system`, `scenes` and `tweens` skills. Chose the Stage scene's own emitter for `hearts-changed` and `player-died` (following the skill's HUD pattern), with UIScene removing its listeners on SHUTDOWN, rather than a global bus.
  - `King` gained `hearts`, `takeDamage()`, `restoreHearts()` and a four-cycle alpha blink tween sized from `KING_INVULNERABLE_MS`; it emits the initial full count from its constructor so a running HUD resets on a Stage restart. Debug K/H hotkeys are registered by the king itself, so `StageScene` was not touched.
  - `UIScene` draws and swaps five scaled heart icons and shows/hides the temporary "DEAD" text from the two events. Kept heart scale/spacing as local presentation constants, consistent with earlier tasks.
  - Found a real bug in the restart test: after a UIScene restart the K/H hotkeys stopped working because `Debug.init` skipped rebind on the same scene instance. Fixed `Debug.init` to rebind every hotkey on every start, and made `Debug.addHotkey` replace same-key registrations so old callbacks cannot stack.
  - Verified in headless Edge with CDP key events and a temporary handle (removed afterwards): 24/24 checks — one listener each at boot, K removes one heart with HUD swap, 5 rapid presses inside 800 ms remove only one, blink observed then alpha restored, H heals, five spaced hits show "DEAD" and H hides it, UI/Stage restarts keep single listeners and single-step damage, no JS errors. Screenshots confirm the heart row and the centred "DEAD".
  - Rebuilt after removing the handle and re-ran the normal/debug headless check: no JS errors. `npm run build` passes.
  - Next action for the coder AI: Task 1.8 (text system, English and Arabic).
- Saturday 12 December 2026 — Task 1.8 finished (commit follows this log entry):
  - Added `src/systems/I18n.ts` with the exported `I18n` singleton. Bundler-mode JSON imports worked without touching `tsconfig.json`; the provided `en.json` and `ar.json` were only read, never edited. Missing keys return `[key]` and warn only when `Debug.active`.
  - `I18n.events` (a `Phaser.Events.EventEmitter`) emits `language-changed`; `UIScene` listens, removes the listener on SHUTDOWN and refreshes the title. The L hotkey is registered through `Debug.addHotkey` and toggles via `I18n.toggle()`.
  - Replaced the temporary hard-coded title with `I18n.t('ui.title')`; "DEAD" remains the only allowed temporary visible string.
  - Verified in headless Edge with CDP key events and a temporary handle (removed afterwards): 16/16 checks — English boot title, one listener, L listed once, L toggles to the Arabic title and back, `isRtl()` tracks the language, missing keys bracketed with a debug-only warning, UI restart keeps a single listener, normal mode has no overlay and no warning, no JS errors. Screenshots confirm both titles and connected Arabic glyphs.
  - Rebuilt after removing the handle and re-ran the normal/debug headless check: no JS errors. `npm run build` passes.
  - Next action for the coder AI: Task 1.9 (dialogue box and the Arabic Day-1 test).
- Saturday 12 December 2026 — Task 1.9 finished (commit follows this log entry):
  - Read the Phaser 4.3.0 `text-and-bitmaptext` and `events-system` skills first. The skill's note that `setRTL()` needs `updateText()`, plus the Phaser source, showed that the RTL setup (hidden DOM canvas, `originX = 1`, canvas direction) runs only in the `Text` constructor — so the panel rebuilds its two Text objects when the language changes direction instead of restyling them.
  - Added `DialogueBox` (conversation state, delta-based typewriter, E/Space advance) and `DialoguePanel` (panel, speaker, line, both layouts). Split into two files because the combined class was 246 lines and `AGENTS.md` §5 asks for under about 200.
  - Wired the state through events: the box emits `opened`/`closed`, `UIScene` forwards them to the Stage scene's emitter as `dialogue-started`/`dialogue-finished`, and `StageScene` toggles `InputSystem.enabled`. The debug `T` hotkey plays Cassian's five lines.
  - Measured the panel text widths in a throwaway page with the real Cairo files, then chose a 700 px column at 30 px so `hero5.2` wraps into two lines in both languages instead of guessing.
  - Verified in headless Edge via CDP with a temporary handle (removed afterwards): 38/38 checks — open/close, speaker order, typewriter at 37 cps of game time, reveal-all then advance, input locked during the dialogue and restored after, Arabic `rtl`/right alignment/origin/canvas direction, `hero5.2` wrapping into two lines, mid-dialogue language switch, UI restart keeping one listener per event, no page errors. Screenshots confirm both languages.
  - Found and fixed a real bug: Phaser's plugins subscribe to `SHUTDOWN` before `create`, so the panel is already destroyed when `UIScene`'s shutdown handler ran; `close()` saw a closed panel, emitted nothing, and input stayed disabled after a UI restart mid-dialogue. The box now keeps its own `open` flag.
  - Rebuilt after removing the handle and re-ran the normal/debug headless check: no page errors. `npm run build` passes.
  - Next action for the coder AI: Task 1.10 (talking to an NPC).
- Saturday 12 December 2026 — Task 1.10 finished (commit follows this log entry):
  - Added `Npc` (a sprite carrying `npcId` and the stage data's `dialogue`) and made `StageLoader` build them, so `LoadedStage.npcs` is now entities instead of JSON entries. Added `InteractHint` in `UIScene`: a "Talk: E" label above the NPC's head, positioned through the world camera so it stays sharp at zoom 1.
  - `StageScene.updateInteraction()` picks the nearest NPC inside `INTERACT_RANGE`, emits `npc-hint-changed` only on a real change, and emits `dialogue-requested` on E — or `dialogue-advance` when a box is already open, so a second conversation can never start. `UIScene` only forwards those three events into the box and the hint.
  - Found and fixed a real bug: two scenes were reading the same physical keys one frame apart, so the press that opened a box skipped its first line and the press that closed it reopened it (traced in the log as `advance 4228` then `E-read 4228`, and `finished 4628` then `REQUEST 4645`). `DialogueBox` lost its keyboard entirely and now exposes `advance()`; `InputSystem` (plus the new `attackPressed()`) is the single reader. This is the same class of bug as Task 1.9's shutdown bug: two owners of one piece of state.
  - Found and fixed a visual bug: Mira's sprite showed through the 78%-alpha panel as a brown square while she stood behind the box. The panel is now opaque, with a comment saying why.
  - Verified in headless Edge via CDP with a temporary handle (removed afterwards): 30/30 checks — hint out of range absent, present and exactly over the NPC inside the range, gone after walking away; E out of range does nothing and is not buffered; E in range opens Mira's two lines at index 0 with input locked and the hint hidden; the opening press does not skip line 1; E and Space both advance; the box closes and input returns; E reopens. Screenshots confirm the hint and the dialogue. No page errors.
  - Rebuilt after removing the handle and re-ran the normal/debug headless check: no page errors. `npm run build` passes.
  - Next action for the coder AI: Task 1.11 (wrap-up).
- Saturday 12 December 2026 — Task 1.11 finished (commit follows this log entry):
  - Rewrote `CREDITS.md`: kept the Cairo row, added "Built with **Phaser (MIT)**", an "Engine and libraries" table row for Phaser 4.3.0, and an "Art and audio" section stating that no external asset exists yet (all sprites are code-drawn placeholders). The in-game Credits screen is still to come.
  - Rewrote `README.md`: two lines of pitch, `npm install` / `npm run dev`, build and preview commands, the `?debug` URL with the K/H/L/T hotkeys, the controls table, and where the docs live.
  - Audited `src/`: no `console.log`, no temporary test rows or debug handles; the only console call is the deliberate debug-gated missing-key warning in `I18n`. Largest file is `UIScene.ts` at 184 lines, so every file is inside the 200-line rule.
  - `npm run build` passes. Headless Edge check against the running dev server: canvas 1280x720, room/king/Mira/hearts drawn, `?debug` overlay reads `FPS 58 / Bolts 0 / Hotkeys: K damage | H heal | T dialogue | L language` with wall hitboxes drawn, normal load has no overlay and no hitboxes. No page errors other than the expected `/favicon.ico` 404.
  - Phase 1 is code-complete. Left for the human: merge `phase-1-core` into `main`, push, check the Vercel link, tag `phase-1-done`.
  - Next action for the coder AI: nothing in Phase 1 — wait for the Phase 2 plan file.

# PLAN — Phase 0 (Setup) and Phase 1 (Core engine)

Branch for Phase 0: `phase-0-setup`. Branch for Phase 1: `phase-1-core`.
Estimated time: Phase 0 about 1.5 hours, Phase 1 about 5-6 hours.

## How to give a task to the coder AI

Paste this, changing the task number:

```
Read AGENTS.md and docs/plans/phase-0-1.md.
Do ONLY Task 1.4 from that plan. Follow every rule in AGENTS.md.
When done, report: files changed, how to test, known problems.
```

One task per session. Test by hand, commit, then the next task.

## Decisions fixed for this phase (do not change)

| Topic | Decision |
|---|---|
| Canvas | 1280x720, `Phaser.Scale.FIT`, `CENTER_BOTH` |
| Pixel rendering | `render: { smoothPixelArt: true }`. NOT `pixelArt: true` (the Phaser Pixel Art Guide says that mode must avoid zoom) |
| World | Drawn by the main camera at **zoom 4**. A 16x16 tile appears as 64x64 screen pixels. The player sees 320x180 world pixels |
| UI | A second scene, `UIScene`, runs at the same time at zoom 1 (native). All text and HUD live there. Text objects use origin 0 and integer positions |
| Font | Cairo (SIL Open Font License) from `@fontsource/cairo`, weights 400 and 700, Latin and Arabic |
| Art | Placeholders made in code only (colored shapes) |
| Texts | `src/data/text/en.json` and `ar.json` are PROVIDED. Copy them in as they are |
| Level format | In this phase the test room is a small data file. The Tiled map loader comes in Phase 2 |

## Starting values for `src/config.ts` (tune later)

| Name | Value | Notes |
|---|---|---|
| GAME_WIDTH, GAME_HEIGHT | 1280, 720 | |
| WORLD_ZOOM | 4 | |
| TILE_SIZE | 16 | world pixels |
| KING_SPEED | 72 | world pixels per second |
| KING_HEARTS | 5 | |
| KING_INVULNERABLE_MS | 800 | after a hit |
| BOLT_SPEED | 180 | world pixels per second |
| BOLT_INTERVAL_MS | 300 | minimum time between shots |
| BOLT_LIFETIME_MS | 1200 | |
| BOLT_DAMAGE | 1 | |
| BOLT_POOL_SIZE | 20 | |
| TYPEWRITER_CPS | 40 | characters per second |
| INTERACT_RANGE | 20 | world pixels |

---

# PHASE 0 — SETUP

## Task 0.1 — Clean the Vite template

**Goal:** remove the sample code that Vite generated.
**Read first:** `AGENTS.md`.
**Files:** `index.html`, `src/main.ts`, `src/style.css`, and the sample files.
**Steps:**
1. Delete `src/counter.ts` and everything inside `src/assets/`. Delete any other sample file that `index.html` or `main.ts` no longer uses.
2. `index.html`: page title "Eye of Truth", and one empty `<div id="game"></div>` in the body. Remove the sample markup.
3. `src/style.css`: page and body without margin, black background, full height, no scrolling.
4. `src/main.ts`: only import the CSS file for now.

**Acceptance test:** `npm run dev` opens a black page with the title in the browser tab and no console errors. `npm run build` passes.
**Do not touch:** `package.json`, `tsconfig.json`, anything in `docs/`.

## Task 0.2 — Config file and font dependency

**Goal:** one config file for all numbers, and the font installed.
**Files:** `src/config.ts`, `package.json`.
**Steps:**
1. Run `npm install --save-exact @fontsource/cairo` (the human approves this dependency).
2. Create `src/config.ts` with every value from the table "Starting values" above, as named constants with short comments.

**Acceptance test:** `npm run build` passes. `package.json` shows `@fontsource/cairo` with an exact version.
**Do not touch:** other files.

## Task 0.3 — Game start and three scene shells

**Goal:** the game starts, scales correctly, and has the three scenes.
**Read first:** skills `game-setup-and-config`, `scale-and-responsive`, `scenes`, and the cheat sheet of the Pixel Art Guide.
**Files:** `src/main.ts`, `src/scenes/BootScene.ts`, `src/scenes/StageScene.ts`, `src/scenes/UIScene.ts`.
**Steps:**
1. `main.ts`: create the game with the fixed decisions above (size, scale mode, `smoothPixelArt`, Arcade Physics with zero gravity and debug off, parent `game`). Scene order: `BootScene`, `StageScene`, `UIScene`.
2. Import the Cairo CSS files for Latin and Arabic, weights 400 and 700 (from `@fontsource/cairo`).
3. `BootScene`: wait until the font is really loaded before moving on. The skill `text-and-bitmaptext` explains that a font from CSS loads lazily, so use `document.fonts.load` for a regular Latin sample, for a **bold** Latin sample (otherwise bold text silently falls back to another font), and for an Arabic sample sentence (the Arabic sample forces the Arabic file to load). Then start `StageScene`.
4. `StageScene`: fill the world with a dark green rectangle larger than the screen, set the main camera zoom from config, and launch `UIScene`.
5. `UIScene`: show the text "Eye of Truth" at the top left, Cairo bold, white, origin 0, integer position.

**Acceptance test:** resize the browser window: the game stays 16:9, centered, with black bars. The text is sharp. No console errors. `npm run build` passes.
**Do not touch:** `config.ts` values.

## Task 0.4 — HUMAN ONLY: GitHub and deployment

Not for the coder AI.
1. Check that `.gitignore` contains `node_modules` and `dist`.
2. Commit, push `main` and the phase branch.
3. On vercel.com: import the GitHub repository. Framework: Vite. Build command: `npm run build`. Output folder: `dist`.
4. Open the public link: it must show the black page with "Eye of Truth".
5. Update `docs/PROGRESS.md`, commit, tag `phase-0-done`.

(GitHub Pages is only an option if the repository is public. Vercel works with a private repository.)

**Phase 0 is done when** the public link works and `docs/` plus `AGENTS.md` are in the repository.

---

# PHASE 1 — CORE ENGINE

## Task 1.1 — Placeholder textures

**Goal:** colored shapes that stand in for real sprites.
**Read first:** skill `graphics-and-shapes` (how to make a texture from a Graphics object).
**Files:** `src/systems/PlaceholderTextures.ts`, `src/scenes/BootScene.ts`.
**Steps:** a function called by `BootScene` that generates these textures by code:

| Texture key | Size | Look |
|---|---|---|
| `king` | 12x14 | purple body, yellow stripe on top |
| `npc` | 12x14 | orange body |
| `hero` | 14x16 | red body |
| `bolt` | 6x6 | cyan circle |
| `floor` | 16x16 | dark green with a slightly lighter dot |
| `wall` | 16x16 | gray with a darker border |
| `heart_full`, `heart_empty` | 8x8 | red filled heart shape or square, and an outline version |

**Acceptance test:** temporarily draw each texture once in a row in `StageScene`, check they are crisp and the right size, then **remove the row**.
**Do not touch:** `config.ts`.

## Task 1.2 — Input system

**Goal:** one place that reads the keyboard.
**Read first:** skill `input-keyboard-mouse-touch`.
**Files:** `src/systems/InputSystem.ts`.
**Steps:** a class created by a scene. It offers:
- `getMove()`: a movement vector from WASD or the arrow keys. Diagonal movement must have length 1, not 1.41.
- `attackHeld()`: Space is held.
- `interactPressed()`: E was pressed this frame.
- `pausePressed()`: Esc was pressed this frame.
- `enabled`: when false, `getMove()` returns zero and `attackHeld()` returns false (dialogue will use this).

**Acceptance test:** temporary text in `UIScene` shows the vector and the key states. Diagonal length is 1. Remove the temporary text after the test.
**Do not touch:** other systems.

## Task 1.3 — Debug system

**Goal:** a debug mode so the team can test fast.
**Read first:** skill `events-system`.
**Files:** `src/systems/Debug.ts`, `src/scenes/UIScene.ts`.
**Steps:**
1. Debug is active only when the URL contains `?debug`.
2. When active, `UIScene` shows a small overlay at the top right: FPS and the number of active bolts (shows 0 until Task 1.6).
3. Debug offers a registry: other tasks call something like `Debug.addHotkey('K', 'damage', callback)`. A hotkey works only in debug mode, and the overlay lists all registered hotkeys.
4. Arcade Physics debug drawing (hitboxes) is on only in debug mode.

**Acceptance test:** without `?debug` there is no overlay and no hotkey. With `?debug` the overlay appears and shows the FPS.
**Do not touch:** the input system.

## Task 1.4 — Test room from data and the stage loader

**Goal:** build a room from a data file.
**Read first:** skill `physics-arcade` (static groups and collisions) and `groups-and-containers`.
**Files:** `src/data/stages/test_room.json`, `src/systems/StageLoader.ts`, `src/scenes/StageScene.ts`.
**Steps:**
1. Create `test_room.json` with exactly this shape (sizes in tiles):

```json
{
  "id": "test_room",
  "mode": "open",
  "size": { "wide": 40, "high": 23 },
  "walls": [
    { "x": 0, "y": 0, "w": 40, "h": 1 },
    { "x": 0, "y": 22, "w": 40, "h": 1 },
    { "x": 0, "y": 0, "w": 1, "h": 23 },
    { "x": 39, "y": 0, "w": 1, "h": 23 },
    { "x": 12, "y": 6, "w": 3, "h": 3 },
    { "x": 22, "y": 12, "w": 4, "h": 2 },
    { "x": 28, "y": 5, "w": 2, "h": 6 }
  ],
  "spawns": { "king": { "x": 4, "y": 11 } },
  "npcs": [
    {
      "id": "mira", "x": 10, "y": 15,
      "dialogue": [
        { "speaker": "name.mira", "text": "npc.mira.1" },
        { "speaker": "name.king", "text": "npc.mira.2" }
      ]
    }
  ]
}
```

2. `StageLoader` reads a stage data object and builds: the floor (one repeating floor texture over the whole room), a static group of wall tiles from the `walls` rectangles, and returns the spawn positions and the NPC list. It must work for ANY stage file of this shape, not only the test room.
3. `StageScene` loads `test_room.json` through the loader. Camera bounds and physics world bounds are the room size in world pixels.

**Acceptance test:** the room is visible at zoom 4 with walls. No console errors. Changing a number in the JSON changes the room without touching code.
**Do not touch:** `config.ts`, `UIScene`.

## Task 1.5 — The king

**Goal:** a smooth, collision-aware player.
**Read first:** skills `physics-arcade`, `cameras` (follow, bounds), `sprites-and-images`.
**Files:** `src/entities/King.ts`, `src/scenes/StageScene.ts`.
**Steps:**
1. `King` is an Arcade sprite using the `king` texture, created at the spawn position.
2. Each frame: movement from `InputSystem.getMove()` times `KING_SPEED`. Diagonals are not faster.
3. The king collides with the walls and stays inside the world bounds.
4. The king remembers `facing`: a unit vector in the last direction of movement (default: down). Expose it.
5. The main camera follows the king with a gentle lerp and stays inside the room bounds. Follow the skill advice about `roundPixels`.

**Acceptance test:** movement is smooth with no jitter. Walls stop the king. Diagonal speed equals straight speed. The camera never shows beyond the room.
**Do not touch:** `StageLoader`'s public behavior.

## Task 1.6 — The soul bolt

**Goal:** the king's attack.
**Read first:** skill `physics-arcade` (groups with `maxSize`, pooling).
**Files:** `src/entities/SoulBolt.ts` (or a small pool class), `src/scenes/StageScene.ts`, `src/systems/Debug.ts` hook.
**Steps:**
1. A pool of `BOLT_POOL_SIZE` bolts created once. **No bolts are created while playing.**
2. While Space is held, a bolt fires in the king's `facing` direction, at most once per `BOLT_INTERVAL_MS`.
3. A bolt returns to the pool when it hits a wall or after `BOLT_LIFETIME_MS`.
4. The debug overlay shows the number of active bolts.

**Acceptance test:** holding Space fires at a steady rate in the facing direction. Walls stop the bolts. The pool size never grows (check the debug count and the number of objects).
**Do not touch:** `King` movement.

## Task 1.7 — Hearts, damage and the heart display

**Goal:** health works and is shown.
**Read first:** skills `events-system`, `scenes` (remove listeners on SHUTDOWN).
**Files:** `src/entities/King.ts`, `src/scenes/UIScene.ts`, `src/systems/Debug.ts` hook.
**Steps:**
1. The king has `hearts` (from config) and a method `takeDamage(amount)`. After a hit the king is invulnerable for `KING_INVULNERABLE_MS` and blinks.
2. The king announces changes through a scene event: `hearts-changed` (current, max) and `player-died` (at zero).
3. `UIScene` listens and draws the hearts at the top left, using `heart_full` and `heart_empty` scaled up (for example by 3), integer positions. It removes its listeners when it shuts down.
4. Debug hotkeys: `K` damages one heart, `H` restores all.
5. On `player-died`, for now only show the text "DEAD" in the middle of the UI. (The real death screen comes later.)

**Acceptance test:** `K` removes a heart. Pressing `K` fast does not remove more than one heart per 800 ms. At zero hearts "DEAD" appears. `H` restores. Restarting the scene does not duplicate listeners.
**Do not touch:** the bolt code.

## Task 1.8 — Text system (English and Arabic)

**Goal:** all visible text comes from keys, in two languages.
**Files:** `src/systems/I18n.ts`, `src/data/text/en.json`, `src/data/text/ar.json` (provided, copy as they are).
**Steps:**
1. `I18n.t(key)` returns the text in the current language. A missing key returns the key in square brackets and prints a console warning only in debug mode.
2. `I18n.setLanguage('en' | 'ar')`, `I18n.getLanguage()`, `I18n.isRtl()`.
3. Changing the language emits an event `language-changed`.
4. Debug hotkey `L` toggles the language.

**Acceptance test:** the title text in `UIScene` is created with `I18n.t('ui.title')` and changes when `L` is pressed ("Eye of Truth" and the Arabic title).
**Do not touch:** the JSON files.

## Task 1.9 — Dialogue box (and the Arabic test)

**Goal:** a dialogue system that works in English and Arabic. **This is the Day-1 Arabic test. If it fails, STOP and report to the human. Do not try a different technique on your own.**
**Read first:** skill `text-and-bitmaptext` (especially `rtl`, `wordWrap`, web fonts), skill `events-system`.
**Files:** `src/systems/DialogueBox.ts`, `src/scenes/UIScene.ts`, `src/systems/Debug.ts` hook.
**Steps:**
1. The dialogue lives in `UIScene`. It shows a dark panel at the bottom of the 1280x720 screen: a speaker name (bold) and the line text. No sprite art is needed yet.
2. It is started with a list of lines, each `{ speaker: key, text: key }`, and shows them one by one through `I18n.t`.
3. Typewriter effect at `TYPEWRITER_CPS`. Pressing E or Space while typing shows the whole line at once. Pressing again moves to the next line. After the last line the box closes.
4. While the dialogue is open, `InputSystem.enabled` is false (use scene events such as `dialogue-started` and `dialogue-finished`, not direct imports between systems).
5. English: left aligned. Arabic: Text style `rtl: true`, `align: 'right'`, origin `(1, 0)` placed at the right edge of the panel, Cairo font, `wordWrap` with `useAdvancedWrap: true`. Wrapping must work on both.

> **Already verified by the plan's author** on Phaser 4.3.0 with exactly this setup (Cairo font, `rtl`, right alignment, advanced word wrap, a partly revealed string, and Latin letters like WASD and E inside Arabic): the letters connect, the order is right to left, the long line wraps correctly. So if your result looks wrong, the cause is most likely a bug in your code (for example the font was not loaded yet, or the bold file was not imported). Fix that first.
6. Debug hotkey `T` starts a test dialogue: the five lines of Sir Cassian (`hero5.1` to `hero5.5`, speakers `name.cassian` and `name.king` in the right order, see `docs/TEXTS.md`).

**Acceptance test (the human checks by eye):**
- In English, the five lines appear with the typewriter effect and advance correctly.
- Press `L`, then `T`: in Arabic the letters are **connected**, the text starts at the right, the word order is correct, and the long line (`hero5.2`) wraps into two lines correctly.
- The typewriter works in Arabic (the letters appear from the right).
- During the dialogue the king cannot move or shoot, and after it he can.

**If the Arabic is broken in the canvas:** report exactly what is wrong (letters not connected, order reversed, wrap reversed, and so on). The human decides to switch dialogue and menus to an HTML text overlay (the fallback in `docs/GAME_DESIGN.md`).
**Do not touch:** the JSON files.

## Task 1.10 — Talking to an NPC

**Goal:** the interaction that the whole game uses.
**Read first:** skill `physics-arcade` (overlap or distance checks).
**Files:** `src/entities/Npc.ts`, `src/systems/StageLoader.ts`, `src/scenes/StageScene.ts`, `src/scenes/UIScene.ts`.
**Steps:**
1. The stage loader creates an `Npc` (the `npc` texture) for each entry in the stage data, at its position.
2. When the king is within `INTERACT_RANGE`, a small hint "E" appears above the NPC (in the world or in `UIScene`).
3. Pressing E starts the NPC's dialogue (the lines come from the stage data). The hint hides during the dialogue. It cannot be started again while open.

**Acceptance test:** walk to Mira: the hint appears. Press E: Mira's line, then the king's line "Always." appear, in both languages (use `L`). Walk away: the hint disappears.
**Do not touch:** `DialogueBox` behavior.

## Task 1.11 — Wrap-up

**Goal:** leave Phase 1 clean.
**Files:** `docs/PROGRESS.md`, `CREDITS.md`, `README.md`.
**Steps:**
1. `CREDITS.md`: add a row for the Cairo font (author: The Cairo Project Authors, license: SIL Open Font License 1.1, source: the `@fontsource/cairo` package). Also add a line "Built with Phaser (MIT)".
2. `README.md`: what the game is in two lines, how to run (`npm install`, `npm run dev`), the debug URL, the controls.
3. `docs/PROGRESS.md`: what is done, what is next (Phase 2), known problems.
4. Confirm no leftover temporary code, no `console.log`, and `npm run build` passes.

**Acceptance test:** a fresh clone runs with `npm install` and `npm run dev`.

---

## Phase 1 is done when

- [ ] The king walks smoothly, collides, and the camera follows
- [ ] The soul bolt fires from a pool
- [ ] Hearts, damage, invulnerability and the heart display work
- [ ] Text comes from keys in English and Arabic, and `L` switches the language
- [ ] The dialogue box works in both languages, including the Arabic test
- [ ] Talking to an NPC works
- [ ] `?debug` works and normal mode shows no debug features
- [ ] The public link shows the latest build

Then: the strong AI reviews the whole diff of `phase-1-core` (check against `AGENTS.md`: file sizes, no hard-coded text, no `if (stage ...)`, no leftover temporary code), the human tags `phase-1-done`, and the strong AI writes the plan for Phase 2.

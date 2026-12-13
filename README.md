# Eye of Truth

A 2D fantasy browser game. A king who fears loss must activate five points of a star
across his kingdom — and the price of his immortality is everyone he was trying to save.

Made with Phaser 4, TypeScript and Vite. English and Arabic, right-to-left included.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

The build output is `dist/`. Never commit `node_modules/` or `dist/`.

## Play stage 1

There is no title screen yet, and a normal load opens the test room. Open stage 1 through
debug mode:

http://localhost:5173/?debug&stage=stage1

1. You start on the left side of the map. Mira and Oswin are nearby: walk up to one and
   press `E` to talk (`E` or `Space` reveals and advances each line).
2. Find the gold key in the upper middle of the map and walk over it. A key icon appears
   in the HUD.
3. Walk to the gate in the fence on the right (middle height). Without the key it stays shut
   and shows a message; with the key, touching it opens it.
4. Walk through. Brannic speaks, then the fight starts and his health bar appears at the top.
   He rests, flashes (the warning), then charges in a straight line: step aside and hit him
   with the soul bolt (`Space`, hold to keep firing). Twelve hits defeat him. Touching him
   costs a heart.
5. A glowing star point appears. Stand on it and hold `E` until it activates.
6. The kingdom map shows point A lit. It returns to stage 1 after 4 seconds or on `E`.

If you lose all hearts, "DEAD" shows: press `E` to restart the stage from the beginning.

## Debug mode

Add `?debug` to the URL: http://localhost:5173/?debug

This shows an overlay at the top right with the FPS, the number of active bolts and the
list of debug hotkeys, and draws the Arcade Physics hitboxes.

| URL parameter | Effect (debug mode only) |
|---|---|
| `stage=<id>` | Load that stage: `stage1`, `test_room` (default) or `tiled_test` (loader test map) |

| Key | Effect (debug mode only) |
|---|---|
| `K` | Damage one heart |
| `H` | Restore all hearts (while dead: cancels the restart wait) |
| `L` | Switch English / Arabic |
| `T` | Play the test dialogue (Sir Cassian's five lines) |
| `F` | Start the hero fight now, skipping the gate and the dialogue |

## Controls

| Action | Keys |
|---|---|
| Move | `W` `A` `S` `D` or the arrow keys |
| Attack (soul bolt) | `Space` (hold to keep firing) |
| Talk to an NPC | `E` when the hint is shown |
| Reveal / advance a dialogue line | `E` or `Space` |
| Activate the star point | Hold `E` while standing on it |
| Pause | `Esc` (read, but no pause menu yet) |

## Project docs

- `docs/GAME_DESIGN.md` — what the game is (single source of truth)
- `docs/TEXTS.md` — every visible string, English and Arabic
- `docs/ROADMAP.md`, `docs/PROGRESS.md` — plan and current state
- `docs/plans/` — the task plan being worked through
- `AGENTS.md` — rules for the coding AI
- `CREDITS.md` — every external asset and its license

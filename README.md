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

## Debug mode

Add `?debug` to the URL: http://localhost:5173/?debug

This shows an overlay at the top right with the FPS, the number of active bolts and the
list of debug hotkeys, and draws the Arcade Physics hitboxes.

| Key | Effect (debug mode only) |
|---|---|
| `K` | Damage one heart |
| `H` | Restore all hearts |
| `L` | Switch English / Arabic |
| `T` | Play the test dialogue (Sir Cassian's five lines) |

## Controls

| Action | Keys |
|---|---|
| Move | `W` `A` `S` `D` or the arrow keys |
| Attack (soul bolt) | `Space` (hold to keep firing) |
| Talk to an NPC | `E` when the hint is shown |
| Reveal / advance a dialogue line | `E` or `Space` |
| Pause | `Esc` |

## Project docs

- `docs/GAME_DESIGN.md` — what the game is (single source of truth)
- `docs/TEXTS.md` — every visible string, English and Arabic
- `docs/ROADMAP.md`, `docs/PROGRESS.md` — plan and current state
- `docs/plans/` — the task plan being worked through
- `AGENTS.md` — rules for the coding AI
- `CREDITS.md` — every external asset and its license

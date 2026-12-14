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

## Play the game

A normal load opens the title screen: **Start**, **Settings** (language, music and effect
volume, fullscreen) and **Credits**. Settings are saved in the browser.

Every stage works the same way: talk to the people you meet (`E`), open the way to the hero,
listen to the hero, win the fight with the soul bolt, then stand on the star point and hold
`E`. The kingdom map shows the points lit so far and the bottle filling, then the next
stage starts.

| Stage | Place | Way to the hero | Hero and attack |
|---|---|---|---|
| 1 | Ashvale Village | Find the key, open the gate (tutorial lines on screen) | Brannic: straight charges |
| 2 | Whispering Wood | Find the key | Sylwen: aimed arrows |
| 3 | Hollow Cave | Dark: talk to Dorrin to get the lantern, then find the key | Grum: rings of fire |
| 4 | Lake Temple | Step on the three floor switches in the right order (wrong order resets them) | Nerith: homing water orbs |
| 5 | The Castle | Find the key | Sir Cassian: charge, arrows and rings, faster at half health |

After the fifth point: the ending. Hold `E` to drink. Then the credits, then the title.

Losing all hearts opens the death screen: **Retry** restarts the stage, **Quit** goes to the
title. `Esc` pauses (Resume, Settings, Quit to title). `M` mutes all sound.

## Debug mode

Add `?debug` to the URL: http://localhost:5173/?debug

This shows an overlay at the top right with the FPS, the number of active bolts and enemy
shots, the fight state and the list of debug hotkeys, and draws the Arcade Physics hitboxes.
Without `stage=` or `hero=` it opens the title screen as usual.

| URL parameter | Effect (debug mode only) |
|---|---|
| `stage=<id>` | Jump to that stage: `stage1` ... `stage5`, `test_room` or `tiled_test` (loader test map) |
| `hero=<id>` | Put that hero in the test room (`brannic`, `sylwen`, `grum`, `nerith`, `cassian`); `F` starts the fight |

| Key | Effect (debug mode only) |
|---|---|
| `K` | Damage one heart |
| `H` | Restore all hearts (while dead: cancels the restart wait) |
| `L` | Switch English / Arabic |
| `T` | Play the test dialogue (Sir Cassian's five lines) |
| `F` | Start the hero fight now, skipping the gate and the dialogue |
| `G` | Open the gate of the stage |

## Controls

| Action | Keys |
|---|---|
| Move | `W` `A` `S` `D` or the arrow keys |
| Attack (soul bolt) | `Space` (hold to keep firing) |
| Talk to an NPC | `E` when the hint is shown |
| Reveal / advance a dialogue line | `E` or `Space` |
| Activate the star point | Hold `E` while standing on it |
| Drink (ending) | Hold `E` |
| Pause | `Esc` |
| Mute | `M` |
| Menus | Arrow keys or `W` `S`, `Enter` / `Space` / `E` to choose, `Esc` back, or the mouse |

## Project docs

- `docs/GAME_DESIGN.md` — what the game is (single source of truth)
- `docs/TEXTS.md` — every visible string, English and Arabic
- `docs/ROADMAP.md`, `docs/PROGRESS.md` — plan and current state
- `docs/plans/` — the task plan being worked through
- `AGENTS.md` — rules for the coding AI
- `CREDITS.md` — every external asset and its license

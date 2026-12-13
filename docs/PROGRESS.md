# Progress

Last updated: Sunday 13 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-2-stage1`
Current plan: `docs/plans/phase-2.md`
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

Phase 1 and the art import are merged into `main` (not pushed yet). The game boots into the test room: the king walks and collides, the soul bolt fires from a pool, hearts and the 800 ms invulnerability work, all text comes from keys in English and Arabic (`L`), and you can talk to Mira. `?debug` adds the overlay and the hotkeys; a normal load has none of it. Phase 2 has started: the king and Mira are real sprites, stages come from a registry (`?debug&stage=stage1`), stage 1 has a key, a gate that only opens when the king touches it with the key, and Brannic waits behind it with the charge pattern. Walking into the hero zone after the gate opens plays his dialogue, then the fight; the hero health bar shows only while fighting. Defeating him shows the star point; standing on it and holding E for 1.2 s records it in `GameState` and opens the kingdom map (placeholder: five points, lit lines, the new point pulses), which returns to stage 1 after 4 s or on E. At 0 hearts "DEAD" shows and E restarts the same stage (hearts, key, gate and hero reset). Stage 1 now loads the designer's Tiled map (`public/assets/levels/stage1.json`, Ninja Adventure tiles); Brannic and Oswin are real sprites.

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
- [ ] 2.9 Wrap-up

Phase 1: all eleven tasks done and merged. Phase 0: done, deployed on Vercel.

## Known problems

- `assets-import` is merged: 19 character folders are in `public/assets/characters/`, so 2.1 can start. The Craftpix folders came with it and **must not be published** until the organizers accept a private repo (ASSETS.md §1, CREDITS.md).
- Real art: the king, Mira, Brannic and Oswin have walk + idle sheets, stage 1 uses four Ninja Adventure tilesets, and the key is `items/key.png`. The gate has no art (no gate tile is imported; the Craftpix doors cannot be published), and every other sprite, audio and the title, settings, death and credits screens are code-drawn placeholders. No pause menu (`Esc` is read but unused).
- **Map bug (stage 1):** the fence at columns 24-25 alternates `walls` rows with `above`-only rows, so the king walks through the fence on rows 2, 4, 6, 8, 16, 18, 20 and skips the gate. Designer fix: every fence row needs a tile in `walls`. The code was not changed for it.
- Tiled: the map's `hero_zone` rectangle is read again (the map has one; stage data `heroZone` is only a fallback). Wall tiles under the `gate` rectangle never collide and hide when the gate opens. NPC dialogue stays in the stage data; an `npc_<id>` point only moves an NPC listed there. `npc_pip` is ignored: Pip has only an unchecked `spritesheet.png` and no lines.
- `?debug&stage=tiled_test` is a small code-drawn Tiled test map (`public/assets/test/`) for checking the loader.
- The hero is placed in stage 1 and the fight flow (zone, dialogue, fight) is wired in `FightController`; `F` still starts the fight directly in debug. A defeated hero stays defeated until the Stage restarts.
- Death is temporary: "DEAD" + E restarts the stage (`DeathRestart`). The real Death screen ("Retry stage" / "Title") is still to do. Debug `H` while dead cancels the wait.
- `StageScene.ts` (224) and `Hero.ts` (202) are a little over the 200-line guide.
- `npm run build` currently fails in its cleanup step: the `safe-delete` helper times out removing the old `dist/`. Delete `dist/` by hand, or build with `npx vite build --outDir <tmp> --emptyOutDir false`. The code itself builds and type-checks.
- The star point shows "Activate the point" (`tut.point`) at the bottom and "Hold: E" (`tut.point_hold`, added 13 Dec at the human's request) above the point while the king stands on it. Stage-to-vertex mapping lives in `src/data/kingdomMap.ts`.
- "DEAD" in `UIScene` is the only hard-coded visible string. It is temporary and allowed until the real death screen exists.
- Arabic text direction is fixed in the Phaser `Text` constructor, so a language change rebuilds the Text objects. Do not try to restyle them in place.
- `main` and `phase-2-stage1` exist locally only. Nothing is pushed yet: the human pushes and checks the Vercel link.

## Next action

Designer: close the fence gaps in `stage1.json`. Then Task 2.9: wrap-up and a timed play-through of stage 1.

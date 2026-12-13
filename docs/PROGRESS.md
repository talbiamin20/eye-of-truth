# Progress

Last updated: Sunday 13 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-2-stage1`
Current plan: `docs/plans/phase-2.md`
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

Phase 1 and the art import are merged into `main` (not pushed yet). The game boots into the test room: the king walks and collides, the soul bolt fires from a pool, hearts and the 800 ms invulnerability work, all text comes from keys in English and Arabic (`L`), and you can talk to Mira. `?debug` adds the overlay and the hotkeys; a normal load has none of it. Phase 2 has started: the king and Mira are real sprites, stages come from a registry (`?debug&stage=stage1`), stage 1 has a key, a gate that only opens when the king touches it with the key, and Brannic waits behind it with the charge pattern. Walking into the hero zone after the gate opens plays his dialogue, then the fight; the hero health bar shows only while fighting. Defeating him shows the star point; standing on it and holding E for 1.2 s records it in `GameState` and opens the kingdom map (placeholder: five points, lit lines, the new point pulses), which returns to stage 1 after 4 s or on E.

## Phase 2 checklist

- [x] 2.0 Housekeeping
- [x] 2.1 Real sprites for the king and Mira
- [x] 2.2 Stage registry (no more hard-coded test room)
- [x] 2.3 Key and gate
- [x] 2.4 Hero data and the charge hero (Brannic)
- [x] 2.5 Hero dialogue and fight flow
- [x] 2.6 Point activation and the kingdom map
- [ ] 2.7 Death and restart (temporary)
- [ ] 2.8 Real art for stage 1
- [ ] 2.9 Wrap-up

Phase 1: all eleven tasks done and merged. Phase 0: done, deployed on Vercel.

## Known problems

- `assets-import` is merged: 19 character folders are in `public/assets/characters/`, so 2.1 can start. The Craftpix folders came with it and **must not be published** until the organizers accept a private repo (ASSETS.md §1, CREDITS.md).
- Real art: the king and Mira have walk + idle sheets. Brannic is still the red `hero` placeholder (2.8), and every other sprite, all tiles, audio and the title, settings, death and credits screens are code-drawn placeholders. No pause menu (`Esc` is read but unused).
- Wall tiles are drawn at depth 0 while characters sort by `y`, so the king draws over a wall block he stands behind. Phase 2.8 (Tiled `above` layer) fixes it.
- The hero is placed in stage 1 and the fight flow (zone, dialogue, fight) is wired in `FightController`; `F` still starts the fight directly in debug. A defeated hero stays defeated until the Stage restarts.
- After a death mid-fight the hero resets to full health where it died and the zone is re-armed, so the conversation replays on the way back in. The death screen and the restart are Task 2.7; the dead king cannot start the dialogue in the meantime.
- The HUD key icon is not hidden on a Stage restart (the UI scene owns it); Task 2.7 resets the stage state.
- `npm run build` currently fails in its cleanup step: the `safe-delete` helper times out removing the old `dist/`. Delete `dist/` by hand, or build with `npx vite build --outDir <tmp> --emptyOutDir false`. The code itself builds and type-checks.
- The point prompt uses `tut.point` ("Activate the point"); no text key says "hold E" yet. Suggested new key for the human to word: `tut.point_hold`. Stage-to-vertex mapping lives in `src/data/kingdomMap.ts`.
- "DEAD" in `UIScene` is the only hard-coded visible string. It is temporary and allowed until the real death screen exists.
- Arabic text direction is fixed in the Phaser `Text` constructor, so a language change rebuilds the Text objects. Do not try to restyle them in place.
- `main` and `phase-2-stage1` exist locally only. Nothing is pushed yet: the human pushes and checks the Vercel link.

## Next action

Task 2.7: death and restart (temporary). On `player-died` show "DEAD", wait for E, restart the Stage with the same stage id; check for doubled listeners, hotkeys and bolts.

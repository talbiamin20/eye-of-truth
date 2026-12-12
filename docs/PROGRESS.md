# Progress

Last updated: Saturday 12 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-2-stage1`
Current plan: `docs/plans/phase-2.md`
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

Phase 1 and the art import are merged into `main` (not pushed yet). The game boots into the test room: the king walks and collides, the soul bolt fires from a pool, hearts and the 800 ms invulnerability work, all text comes from keys in English and Arabic (`L`), and you can talk to Mira. `?debug` adds the overlay and the hotkeys; a normal load has none of it. Phase 2 has started: the king and Mira are real sprites, stages come from a registry (`?debug&stage=stage1`), and stage 1 has a key, a gate and a HUD key icon.

## Phase 2 checklist

- [x] 2.0 Housekeeping
- [x] 2.1 Real sprites for the king and Mira
- [x] 2.2 Stage registry (no more hard-coded test room)
- [x] 2.3 Key and gate
- [ ] 2.4 Hero data and the charge hero (Brannic)
- [ ] 2.5 Hero dialogue and fight flow
- [ ] 2.6 Point activation and the kingdom map
- [ ] 2.7 Death and restart (temporary)
- [ ] 2.8 Real art for stage 1
- [ ] 2.9 Wrap-up

Phase 1: all eleven tasks done and merged. Phase 0: done, deployed on Vercel.

## Known problems

- `assets-import` is merged: 19 character folders are in `public/assets/characters/`, so 2.1 can start. The Craftpix folders came with it and **must not be published** until the organizers accept a private repo (ASSETS.md §1, CREDITS.md).
- Real art: only the king and Mira (walk + idle). Every other sprite, all tiles, audio and the title, settings, death and credits screens are still code-drawn placeholders. No pause menu (`Esc` is read but unused).
- Wall tiles are drawn at depth 0 while characters sort by `y`, so the king draws over a wall block he stands behind. Phase 2.8 (Tiled `above` layer) fixes it.
- Bolts ignore the closed gate (only the king collides with it), so the hero could be shot through it once he exists. Fix in 2.4/2.8.
- `npm run build` currently fails in its cleanup step: the `safe-delete` helper times out removing the old `dist/`. Delete `dist/` by hand, or build with `npx vite build --outDir <tmp> --emptyOutDir false`. The code itself builds and type-checks.
- "DEAD" in `UIScene` is the only hard-coded visible string. It is temporary and allowed until the real death screen exists.
- Arabic text direction is fixed in the Phaser `Text` constructor, so a language change rebuilds the Text objects. Do not try to restyle them in place.
- `main` and `phase-2-stage1` exist locally only. Nothing is pushed yet: the human pushes and checks the Vercel link.

## Next action

Task 2.4: hero data and Brannic. `src/data/heroes.ts`, `src/entities/Hero.ts`, `src/entities/patterns/ChargePattern.ts`, the hero health bar, and the `F` debug hotkey. Uses the `hero` placeholder texture until 2.8.

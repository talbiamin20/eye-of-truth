# Progress

Last updated: Saturday 12 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-2-stage1`
Current plan: `docs/plans/phase-2.md`
Phases 0 and 1 in full: `docs/PROGRESS_ARCHIVE.md`.

## Where we are

Phase 1 is merged into `main` (fast-forward, not pushed yet). The game boots into the test room: the king walks and collides, the soul bolt fires from a pool, hearts and the 800 ms invulnerability work, all text comes from keys in English and Arabic (`L`), and you can talk to Mira. `?debug` adds the overlay and the hotkeys; a normal load has none of it. Phase 2 has just started.

## Phase 2 checklist

- [x] 2.0 Housekeeping
- [ ] 2.1 Real sprites for the king and Mira
- [ ] 2.2 Stage registry (no more hard-coded test room)
- [ ] 2.3 Key and gate
- [ ] 2.4 Hero data and the charge hero (Brannic)
- [ ] 2.5 Hero dialogue and fight flow
- [ ] 2.6 Point activation and the kingdom map
- [ ] 2.7 Death and restart (temporary)
- [ ] 2.8 Real art for stage 1
- [ ] 2.9 Wrap-up

Phase 1: all eleven tasks done and merged. Phase 0: done, deployed on Vercel.

## Known problems

- `assets-import` is **not** merged. It holds the character sheets (needed by 2.1) plus Craftpix files that ASSETS.md §1 forbids in a public repo. The human decides how to split it.
- Every sprite is still a code-drawn placeholder. No tiles, no audio, no title, settings, death or credits screen, no pause menu (`Esc` is read but unused).
- "DEAD" in `UIScene` is the only hard-coded visible string. It is temporary and allowed until the real death screen exists.
- Arabic text direction is fixed in the Phaser `Text` constructor, so a language change rebuilds the Text objects. Do not try to restyle them in place.
- `main` and `phase-2-stage1` exist locally only. The human merges and pushes.

## Next action

Task 2.1: real sprites for the king and Mira (`src/data/characters.ts`, `BootScene` sheets, `King` animations, `Npc` by `npcId`, depth by `y`). It needs the character assets from `assets-import` first.

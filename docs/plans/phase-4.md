# Phase 4 plan: stages 2 to 5, audio, screens and the ending

Branch: `phase-4-content`, created from `main` after Phase 2 (tasks 2.0 to 2.9) is merged. Hero patterns come from the `heroes-patterns` branch (Phase 3 heroes plan); merge it first if it is ready. If a pattern is not ready, the hero keeps `charge` (set in P.1).

Standard prompt for every task:

```
Read AGENTS.md and docs/plans/phase-4.md and docs/ASSETS.md.
Do ONLY Task S.X. Then report: files changed, how to test, known problems.
```

Rules that still apply: one task = one commit, build passes, no hard-coded visible text (ask the human before adding any new text key; the text JSON files come from the human), balance numbers in `src/config.ts`, files under about 200 lines, update PROGRESS.md (max 5 lines) and CREDITS.md, stop and report after 2 failed attempts. Read `docs/GAME_DESIGN.md` for stage details and `docs/TEXTS.md` for every text key.

## Task S.1 Stage progression

1. `GameState` holds the ordered list `stage1` to `stage5` and the index of the current one. The stage to vertex mapping is already in Task 2.6.
2. After the map screen, go to the next stage; after stage 5, go to the ending (Task S.9). On a restart or a new game, reset `GameState`.
3. Add stage data files `stage2` to `stage5` (same shape as `stage1`) with: the Tiled map path, hero id (stage2 sylwen, stage3 grum, stage4 nerith, stage5 cassian), key, gate, hero zone, point, and their NPCs (npc keys are in TEXTS.md). If a map file is missing, the data file points to a small generated fallback layout built from rectangles, so the stage still plays.
4. Debug: `?debug&stage=stageN` loads any stage directly.

Done when: finishing stage 1 leads to stage 2, and so on, and each stage shows its own hero and NPC lines.

## Task S.2 Stage 3 lantern

Read the stage 3 section of `docs/GAME_DESIGN.md`. The stage has `dark: true`. Use Phaser 4 lights as described in `node_modules/phaser/skills/lighting/SKILL.md`: the world is dark, the king carries a light of radius `LANTERN_RADIUS` after Dorrin gives the lantern (NPC dialogue end event). Before that the light radius is `LANTERN_RADIUS_DIM`. If lights are too slow (below 55 FPS in debug), fall back to a dark overlay with a soft circle cut out around the king.
Config: `LANTERN_RADIUS = 90`, `LANTERN_RADIUS_DIM = 30`.

## Task S.3 Stage 4 switch puzzle

Three switches (`switch_moon`, `switch_wave`, `switch_star` objects). The correct order is given in the stage 4 section of `docs/GAME_DESIGN.md` and by Marla's hint text. Pressing a switch (E) lights it; a wrong order resets all three with a sound and a message; the correct order opens the gate. Data-driven: the order is a list in the stage data, not an `if`.

## Task S.4 Audio system

1. `src/systems/AudioSystem.ts`: load the chosen music and sound effects from `public/assets/audio/` (the human provides the files and a list in `docs/AUDIO.md`: name, file, use). Keys by logical name (`sfx_bolt`, `sfx_key`, `sfx_gate`, `sfx_hit`, `sfx_die`, `sfx_point`, `music_title`, `music_stage`, `music_boss`, `music_end`).
2. It listens to the existing events (`key-collected`, `gate-opened`, `hero-defeated`, `player-died`, `point-activated`) and plays the matching sound. Bolt firing plays `sfx_bolt` throttled by `BOLT_INTERVAL_MS`. Music switches to `music_boss` when the fight starts and back when it ends.
3. Volumes `MUSIC_VOLUME` and `SFX_VOLUME` in config, changed by the Settings screen (Task S.6) and saved to `localStorage`. Browsers block sound until a key press: start music after the first input.
4. Credit every audio file in CREDITS.md.

## Task S.5 Title screen

A `TitleScene` shown first (before the stage): the game title from `ui.title` in Cairo large, buttons Start and Settings, navigated by arrow keys and Enter. English and Arabic both correct (RTL layout flips the button order and alignment). Background: the hand-made title image if `public/assets/ui/title_bg.png` exists, otherwise a dark plain background. Use `ui.*` keys; ask the human for any new key.

## Task S.6 Settings screen

Language (English / Arabic) applies immediately and is saved to `localStorage`; music volume; effects volume; Back. Reachable from the title and from a pause screen (Esc) during play. The `L` debug hotkey stays.

## Task S.7 Death screen

Replace the temporary "DEAD" overlay with a real Death scene: the text `ui.died`, options Retry (restart the same stage) and Title. Keyboard only. Reset hearts, key, gate and fight state on retry (reuse Task 2.7).

## Task S.8 Credits scene

Reads a list from `src/data/credits.ts` (the same rows as CREDITS.md: asset, author, license) and scrolls it; reachable from the title and shown after the ending. Esc returns to the title.

## Task S.9 Ending

Read the ending section of `docs/GAME_DESIGN.md` and the `end.*` keys in `docs/TEXTS.md`.
1. After the fifth point, the kingdom map draws the last line and the star glows (extend MapScene).
2. Ending scene: souls rise as the `soul` sprites float upward from the kingdom and flow into the bottle; the bottle has six images (`public/assets/map/bottle_0.png` to `bottle_5.png`) and fills step by step over `ENDING_FILL_MS`. If those files do not exist, draw a code-drawn bottle with a rising fill.
3. The king appears; the prompt `ui.hold_e` (ask the human for wording); holding E for `ENDING_HOLD_MS` drinks it. Releasing resets the hold bar.
4. Then the `end.*` lines (immortal, alone) with the typewriter, a fade, and the Credits scene. Then back to the title.
Config: `ENDING_FILL_MS = 6000`, `ENDING_HOLD_MS = 2500`.

## Task S.10 Polish and wrap-up

Pause with Esc (resume, settings, title). The mute key `M`. A final pass of PROGRESS, README, CREDITS. A full playthrough by the human with a stopwatch: each stage under 4 minutes.

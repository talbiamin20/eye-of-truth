# AGENTS.md — Rules for the coding AI

Read this file at the start of EVERY session. Then read `docs/GAME_DESIGN.md`, `docs/TEXTS.md`, `docs/PROGRESS.md` and the current plan in `docs/plans/`.

## 1. Your job

- You write code for **ONE task at a time**, taken from the current plan in `docs/plans/`.
- Do not redesign the game. Do not add features that are not in `docs/GAME_DESIGN.md`. Do not refactor code the task does not mention.
- If the task is unclear or conflicts with the design, **stop and ask the human**. Do not guess.

## 2. Stack

- Phaser 4 (latest 4.x), TypeScript, Vite. Versions are pinned in `package.json`.
- Phaser 4 is new and much training data is about Phaser 3. **Never invent API methods.** If you are not sure a method exists, check the Phaser 4 documentation or write a tiny test scene first.
- **No new dependency** without the human's approval.

## 3. Competition rules you must NEVER break

1. **No AI-generated visuals.** Never generate, trace or "create" sprites, tiles, backgrounds, UI art or logos. Until real art is added by the team, use **placeholders made in code**: colored rectangles, circles, simple shapes.
2. **Every external asset needs credit.** When you add any asset file (art, audio, font) add its entry to `CREDITS.md` in the SAME commit: name, author, license, link. If you do not know the license, do not add the file; ask.
3. All sprites and assets live inside the repo in `public/assets/`.
4. After the deadline nothing is changed. The human decides when the game is submitted.

## 4. Project structure

```
src/
  main.ts              game start
  config.ts            ALL balance numbers (speeds, damage, HP, timers, fire rate)
  scenes/              Boot, Title, Settings, Stage, WorldMap, Death, Ending, Credits
  systems/             Input, Dialogue, Combat, HeroAI, Items (key, lantern), GameState, Audio, I18n, StageLoader
  entities/            King, Npc, Hero, Projectile, Gate, Pickup, Switch
  data/stages/         stage1.json ... stage5.json
  data/heroes/         hero attack patterns as config
  data/text/           en.json, ar.json (generated from docs/TEXTS.md)
public/assets/         characters/, tiles/, items/, ui/, map/ (kingdom map image), audio/, fonts/
public/assets/levels/  the five level maps drawn in Tiled (stage1.json ... stage5.json), made by the designer
docs/                  GAME_DESIGN.md, TEXTS.md, ROADMAP.md, PROGRESS.md, plans/
CREDITS.md
```

## 5. Code rules (so the game stays easy to change)

- **Data-driven:** stages, heroes, NPCs, dialogue and text are data files. **Forbidden:** code like `if (stage === 3)`. A new stage or hero = new data file plus, at most, one new small attack-pattern class registered in a list.
- Files stay **under about 200 lines**. Functions stay small and do one thing.
- Numbers live in `config.ts`, never inside logic.
- Systems talk through Phaser events (`key-collected`, `gate-opened`, `hero-defeated`, `point-activated`, `player-died`), not by importing each other.
- Use **delta time** for movement. Pool projectiles. Do not create objects every frame. The game must hold 60 FPS.
- TypeScript strict mode on. No `any` unless commented why.

## 6. Text and languages (English + Arabic)

- **No hard-coded visible text.** Use `I18n.t('key')`. Keys come from `docs/TEXTS.md`.
- Arabic is right-to-left and needs an Arabic-capable web font. Test Arabic text with the typewriter effect and word wrap. If the canvas cannot render it correctly, use an HTML overlay for dialogue and menus. Tell the human before switching.
- Language switch in Settings changes all text immediately.

## 7. Git rules

- One branch per phase (`phase-2-stage1`). `main` is always playable.
- **One commit per finished task.** Message format: `feat: short description` / `fix: ...` / `chore: ...`.
- **Run `npm run build` before every commit.** Never commit a broken build.
- Never commit `node_modules` or build output. Never rewrite history.
- If a task still fails after **2 attempts**, stop and report. Do not keep trying. The human can reset to the last good commit.

## 8. A task is DONE only when

1. The acceptance test written in the plan passes (the human can repeat it by hand).
2. `npm run build` passes and the browser console shows no errors.
3. `docs/PROGRESS.md` is updated: what is done, what is next, known bugs.
4. The work is committed.

## 9. How to report at the end of every task

- Files changed (list)
- How to test it (exact steps)
- Known problems or things you were unsure about

## 10. Debug mode

`?debug` in the URL: jump to any stage, show hitboxes and FPS, skip dialogue, set hearts to maximum. Keep it working. The team tests with it.

## 11. Do NOT

- Add a feature "to make it better". Missing features go into `docs/PROGRESS.md` as suggestions, not into code.
- Touch files the task does not list.
- Rename or move files without being asked.
- Leave `console.log` debugging in committed code.
- Put secrets or API keys in the repo.

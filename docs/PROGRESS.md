# Progress

Last updated: Friday 11 December 2026
Deadline: Monday 14 December 2026, 23:00 Algeria time (internal target 18:00)
Current branch: `phase-0-setup`
Current plan: `docs/plans/phase-0-1.md`

## Where we are

Phase 0 (Setup) — in progress. No gameplay code yet. Phaser 4.3.0 is installed but not bootstrapped; the project is a clean Vite + TypeScript shell with a central config file and the Cairo font dependency.

## Done

- All project docs are in the repo: `GAME_DESIGN.md`, `TEXTS.md`, `ROADMAP.md`, `ART_BRIEF.md`, `TILED_GUIDE.md`, `plans/phase-0-1.md`.
- English and Arabic text files are in `src/data/text/en.json` and `ar.json` (provided; do not hand-edit).
- Git repository is on GitHub (`origin` = https://github.com/talbiamin20/eye-of-truth.git).
- Commits:
  - `c050e5c` chore: initial import of Eye of Truth project (pushed to `origin/main`)
  - `856bb0e` chore: add project docs (local `main`)
  - `71e060f` chore: clean Vite template (`phase-0-setup`)
  - `3e6d569` feat: add central config and Cairo font dependency (`phase-0-setup`)
- Task 0.1 done:
  - Vite starter code and template assets removed.
  - `index.html` = title "Eye of Truth" + empty `#game` div, no favicon.
  - `src/main.ts` = only the CSS import.
  - `src/style.css` = black full-screen page, no margin, no scrolling.
  - `tsconfig.json` has `"strict": true`; all other flags kept.
  - Deleted `src/counter.ts`, `src/assets/*`, `public/favicon.svg`, `public/icons.svg`.
- `npm run build` passes.
- `AGENTS.md` has a Clarifications section with the six locked answers.
- Task 0.2 done:
  - `@fontsource/cairo` installed at exact version `5.3.1` (only approved font dependency).
  - `src/config.ts` contains every starting value from the plan (screen, zoom, tile size, king, bolt, typewriter, interact range) as named constants with short comments.
  - `CREDITS.md` has the Cairo row (author, SIL OFL 1.1, source, files used) as required by `AGENTS.md`.

## Next

- **Task 0.3**: Phaser boot + `BootScene`, `StageScene`, `UIScene` shells; font loading; 1280x720 FIT, `smoothPixelArt`, world zoom 4, UIScene zoom 1.
- **Task 0.4** (human): push, deploy on Vercel, check the public link, update this file, tag `phase-0-done`.
- Then Phase 1: placeholder textures, input, debug, test room, king, bolts, hearts, I18n, dialogue + Arabic test, NPC interaction.

## Known problems / notes

- Task 0.1 visual check is pending: run `npm run dev` and confirm a black page, tab title "Eye of Truth", no console errors. The automated check was inconclusive; `npm run build` passes.
- Not pushed yet: local `main` and `phase-0-setup` are ahead of `origin/main`. Task 0.4 is the push/deploy step.
- Font files are installed but not imported yet; the CSS imports and the real font-load check happen in Task 0.3.
- Arabic rendering in the Phaser canvas has not been tested yet; the Day-1 test is Task 1.9.
- No game art or audio yet; only code-drawn placeholders are allowed. No external asset has been added, so `CREDITS.md` is still a template.
- GDD section 13 still calls the Arabic title "عين الحقيقة" a proposal, while `TEXTS.md` and the JSONs already use it. Needs human confirmation.
- Title is locked as "Eye of Truth" / "عين الحقيقة".
- Fixed tech decisions are in `AGENTS.md` and the plan: 1280x720 FIT, `smoothPixelArt`, world zoom 4, UIScene zoom 1, Cairo font.

## Session log (newest last)

- Friday 11 December 2026 — Task 0.2 finished and committed as `3e6d569`:
  - Ran `npm install --save-exact @fontsource/cairo`; `dependencies` now shows `"@fontsource/cairo": "5.3.1"` (no caret or tilde, as the task requires).
  - Created `src/config.ts` with all 13 starting values (screen size, world zoom, tile size, king, bolt, typewriter, interact range) as exported named constants with short comments and section headers.
  - Added the Cairo row to `CREDITS.md` in the same commit, because `AGENTS.md` section 3 requires a font to be credited in the same commit as the dependency (this supersedes the earlier note that `CREDITS.md` "is still a template"; it is now a template plus one credit row).
  - Updated this file (Done / Next / Known problems) and re-ran `npm run build`: passes.
  - `src/config.ts` is not imported by any code yet; that starts in Task 0.3. Nothing visual has changed, the page is still the black shell from Task 0.1.
  - Next action for the coder AI: Task 0.3.

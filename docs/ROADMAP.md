# ROADMAP — "Eye of Truth"

Deadline: **Monday 14 December, 23:00 (Algeria time).** Today is Friday 11 December.
**Internal submission target: Monday 14 December, 18:00.** The last hours are a safety buffer, not working time.
**Feature freeze: Sunday 13 December, 22:00.** After that, only bug fixes.

## How we work

1. For each phase, the strong AI writes `docs/plans/phase-N.md`: a list of small tasks. Each task has: goal, files to touch, steps, an acceptance test ("press Space, a bolt appears"), and "do not touch anything else".
2. The coder AI gets **one task at a time** (and `AGENTS.md`).
3. A human plays the result, then it is committed.
4. At the end of each phase, the strong AI reviews the whole diff before the next phase starts.

**Rules for the three days**
- The game is **playable and deployed at the end of every day**, even if ugly.
- Update `docs/PROGRESS.md` every evening and do a 10-minute team playtest.
- Never start a lower-priority feature before the higher one works (MUST > SHOULD > COULD in GAME_DESIGN.md).

## Team tracks (three people)

| Track | Person | Responsibility |
|---|---|---|
| **Dev** | Amine | Runs the strong AI and the coder AI, owns the repo, commits, deploys |
| **Art and audio** | Teammate 2 | Chooses and collects asset packs, hand-draws the special pieces, music and sounds, keeps `CREDITS.md` complete |
| **Design, maps, QA, video** | Teammate 3 | Builds the five maps in Tiled, checks all texts (especially Arabic), playtests, records the video |

## Phases

### Phase 0 — Setup (Friday morning, about 2-3 hours)
- Create the GitHub repo. Vite + TypeScript + Phaser 4. Folder structure from `AGENTS.md`. Docs committed.
- Deploy an empty page to a public link (GitHub Pages).
- **Art decision gate (Friday noon):** the art track picks the asset pack(s) and ONE pixel size. Everything else depends on this.
- **Done when:** the public link opens a blank game, and `docs/` and `AGENTS.md` are in the repo.

### Phase 1 — Core engine (Friday, rest of day)
- King movement with smooth collision on a test map, camera follow.
- Soul bolt attack, hearts, hit reaction.
- Dialogue box (typewriter, skip, speaker name) using the text system in English and Arabic. **Arabic test first.**
- Stage loader that reads `stage1.json`. Debug mode.
- **Done when:** the king walks and shoots in a test room, a dialogue shows correctly in both languages, `?debug` works.

### Phase 2 — Stage 1 playable (Friday night to Saturday midday)
- Tutorial prompts, Mira, Oswin, Pip, key, gate, Brannic fight (charge pattern).
- Point activation, world map with star lines, HUD bottle and hearts, death screen.
- **Done when:** Stage 1 plays from start to the world map with no bug. Tag `v0.1`.

### Phase 3 — Stages 2 to 5 (Saturday)
Build in this order, one at a time, each from data: stage 2 (arrows), stage 3 (cave, lantern, shockwave), stage 4 (switch puzzle, water orbs), stage 5 (combined pattern).
- **Done when:** the player can go from Stage 1 to Stage 5 in one run. Placeholder art is fine. Tag `v0.2`. **This is the main milestone: the whole game is playable by Saturday night.**
- If it is not done by Saturday 23:00, apply the cut list below.

### Phase 4 — Ending and screens (Sunday morning)
- Ending scene: star closes, souls stream into the bottle, "Hold E to drink", final text.
- Title, settings (volume, fullscreen, language), pause, credits screen.
- **Done when:** a full run from the title screen to the credits and back works. Tag `v0.3`.

### Phase 5 — Real art, audio and juice (Sunday)
- Replace placeholders with the final art. Music and sound effects.
- Screen shake, hit-stop, particles, glow on souls and star, lantern light, depth sorting and shadows.
- **Done when:** the game looks and sounds like the design. Tag `v0.4`. **Freeze at 22:00.**

### Phase 6 — Freeze, test, submit (Monday)
- Bug fixes only. Three full playthroughs by three people, plus **one first-time player** (a friend) to check that **every stage stays under 4 minutes**.
- Tune numbers in `config.ts` (difficulty, speed).
- Check `CREDITS.md` against every asset in `public/assets/`, and the in-game credits screen.
- Record the video preview. Write the README (what the game is, how to run, controls, credits).
- Final deploy, tag `v1.0`, **submit by 18:00**. After submission: no pushes.

## Art track (runs in parallel from Friday morning)

- **Friday:** choose the pack(s), pixel size, palette. List all needed sprites: 12 characters, tiles for 5 places, key, gate, switches, lantern, bottle, star, UI, cursor/title.
- **Saturday:** deliver the character sprites and tilesets so the maps can be built. Start sound effects and music.
- **Sunday:** hand-drawn pieces (bottle, map, star UI, title logo), final audio mix.
- Every asset goes into `CREDITS.md` the moment it enters the repo.

## Cut list (in this order, if behind schedule)

1. NPCs from stages 2-4 (keep Mira, Oswin, Pip)
2. The lantern and the switch puzzle details (make the key simply visible)
3. Particles and extra effects
4. Music variation per stage
5. Shorten stage maps (stages are data; a 60 s version is enough)

**Never cut:** all 5 points, all 5 heroes with dialogue, the bottle, the ending scene, title/death/settings screens, credits, English and Arabic.

## Risks and answers

| Risk | Answer |
|---|---|
| Arabic text renders badly in the canvas | Test on Friday. Fallback: HTML overlay for dialogue and menus |
| 12 characters in one art style | Decide the pack on Friday noon. If it lacks characters, recolor or reuse |
| The weak AI breaks working code | Small tasks, commit after each one, reset to the last good commit instead of "fixing" for an hour |
| Phaser 4 methods invented by the AI | `AGENTS.md` rule: check docs, tiny test scene, ask |
| Maps take too long | Short 60 s versions first, extend only if time remains |
| Stages too long for a first-time player | First-time playtest on Monday, trim maps if over about 3 minutes |

## Submission checklist (Monday)

- [ ] GitHub repo contains the code AND all sprites
- [ ] `README.md` written
- [ ] `CREDITS.md` and the in-game credits screen list every external asset (art, audio, fonts)
- [ ] No AI-generated visuals anywhere
- [ ] Deployed link works on another computer
- [ ] Every stage under 4 minutes for a first-time player
- [ ] Video preview recorded
- [ ] Tag `v1.0` created, submitted before 18:00
- [ ] No changes after submission

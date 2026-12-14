# GAME DESIGN — "Eye of Truth"

> This file is the single source of truth for WHAT the game is.
> Coder AI: read this file fully before every task. Do not invent features that are not here.
> If something is missing or unclear, ask the human instead of guessing.

---

## 1. Pitch

You play a **king** who wants to live forever. To do it he must activate **5 points** on the map of his kingdom; linked together, the points draw a **star**. Heroes and ordinary people of the kingdom (elves, animals, humans) try to stop him.

You win. Winning is the tragedy: the souls of everyone in the kingdom, including the people you met and the daughter you were protecting, are pulled into a bottle. The king drinks it and becomes immortal, alone, in an empty castle.

**The hook the jury must feel:** the player is the villain who thinks he is the victim, and the game makes the player's own hands do the final act.

Inspiration: the anime *Fullmetal Alchemist* (themes only). All names, designs and text in this game are original. Do not copy characters or designs from any existing game or anime.

---

## 2. Competition rules (HARD CONSTRAINTS)

| Rule | What it means for us |
|---|---|
| Theme: **2D fantasy games** | Fantasy world, 2D graphics |
| Simple game loop: **Tutorial -> Main challenge -> Ending** | Stage 1 = tutorial, stages 2-5 = main challenge, then ending scene |
| Must have: title screen, death screen, settings menu | All three are required |
| **Playtime: max 4 minutes PER STAGE** (confirmed with the organizers) | See section 6. Every stage must stay under 4 minutes, even for a first-time player who reads every line and dies a few times |
| Every tool allowed | OK |
| **Every external asset must be credited** | `CREDITS.md` in repo + a Credits screen in the game |
| **AI is allowed for code ONLY** | **NO AI-generated visuals of any kind (sprites, tiles, backgrounds, UI art, logos, ending images). Penalty.** |
| Game must be in a **GitHub repository** (code AND sprites) | Public/shared repo with all sprites inside |
| **Video preview** of the game required | Screen recording, made at the end |
| **Deadline: 14 December, 23:00 (Algeria time)**. Any change after the deadline is penalized | Nothing is edited after submission |

---

## 3. Story and tone

- **King Veyron.** His queen died years ago. He cannot bear to lose anyone else, especially his daughter **Mira**. His fear of loss is his motive, and the irony is that his plan costs him everyone.
- Tone: warm and bright at the start (village, forest), colder and darker as the stars light up, empty and silent at the end.
- The king is sympathetic but wrong. Never make him a cartoon villain. His lines should show fear, not cruelty.

### Characters

| Name | Role | Appears in |
|---|---|---|
| King Veyron | Player | All |
| Mira | The king's young daughter | Stage 1 (tutorial) |
| Oswin | Old gardener | Stage 1 |
| Pip | Small fox, holds the key | Stage 1 |
| Captain Brannic | Hero 1, captain of the guard | Stage 1 |
| Fenn | Elf child, shows the hidden path | Stage 2 |
| Sylwen | Hero 2, elf archer | Stage 2 |
| Dorrin | Dwarf miner, gives the lantern | Stage 3 |
| Grum | Hero 3, stone guardian of the cave | Stage 3 |
| Marla | Fisherwoman, gives a hint | Stage 4 |
| Nerith | Hero 4, tide witch | Stage 4 |
| Sir Cassian | Hero 5, the old knight who raised Veyron | Stage 5 |

All of them (NPCs and heroes) become souls in the ending, so **every character must have a sprite**. If art time runs short, cut NPCs first (see section 10).

---

## 4. Player, controls, combat

**Controls (keyboard only; mouse only for menus):**
- Move: WASD or arrow keys
- Attack (soul bolt): Space
- Interact / advance dialogue: E
- Skip dialogue line quickly: Space or E
- Pause: Esc

**King:**
- Health: 5 hearts. Short invulnerability after being hit.
- Attack: "soul bolt", a small projectile fired in the facing direction. Limited fire rate. One bolt = 1 damage.
- No inventory screen. The only carried items are the **key** (per stage) and the **lantern** (from stage 3 on), both shown as small HUD icons.

**HUD:**
- Hearts (top left)
- **The bottle** (bottom left): an empty glass bottle on the king's belt from the very first second. It fills with soft light by 20% each time a point is activated. At the end it is full.
- **The star** (top right): mini star outline. Each activated point lights up (see section 5).

**Death:** at 0 hearts show the Death screen: "Retry stage" / "Title". Retry restarts the current stage only.

**Combat design rules:**
- One simple attack pattern per hero (see section 7), readable and fair.
- Target fight length: about 25 seconds per hero. All numbers (hero HP, speeds, damage, fire rate) live in one `config` file so they can be tuned without touching logic.

---

## 5. Game flow and screens

```
Title screen -> (Settings) -> Stage 1 (Tutorial) -> World map -> Stage 2 -> World map -> Stage 3
-> World map -> Stage 4 -> World map -> Stage 5 -> Ending scene -> Credits -> Title screen
```

**Title screen:** game title, Start, Settings, Credits. Background: slow parallax kingdom with the star faintly glowing.

**Settings menu:** music volume, sound-effects volume, fullscreen toggle, **language switch (English / Arabic)**. The chosen language applies to ALL text immediately. Arabic is right-to-left (see section 12).

**Pause menu:** Resume, Settings, Quit to title.

**Death screen:** see section 4.

**World map screen (between stages, about 3 seconds each):**
- Shows the kingdom map with the 5 points placed at the vertices of a 5-pointed star.
- Label the vertices A, B, C, D, E clockwise. Stages are activated in the order **A, C, E, B, D**, so that connecting each new point to the previous one draws the star lines one by one: A-C, C-E, E-B, B-D. After the fifth point, the last line **D-A** closes the star with a flash.
- When a point is activated: the point blooms, the new line draws across the map, the bottle fills by 20%.

**Credits screen:** lists every external asset (name, author, license, link) from `CREDITS.md`.

---

## 6. Time budget (target for a normal first playthrough)

**Hard cap: 4 minutes per stage** (confirmed with the organizers). We do NOT aim for 4 minutes. A first-time player reads dialogue, gets lost and dies, so we design for about 90 seconds for a skilled player and stay safely under the cap.

| Part | Target time (skilled player) |
|---|---|
| Stage 1 (tutorial + first point) | 120 s |
| Stage 2 | 90 s |
| Stage 3 | 90 s |
| Stage 4 | 90 s |
| Stage 5 | 90 s |
| Ending scene | 60 s |
| **Total** | **about 9 min** |

Inside a 90 s stage: about 35 s exploring a map of 2-3 screens and finding the key, about 5 s opening the gate, about 12 s dialogue, about 25 s fight, about 10 s point activation and world map. Dialogue must be skippable line by line.

**Each stage is a data file** (map, NPCs, key position, hero, dialogue). Changing a stage's length or adding content must not require changing game logic. **Length is a dial:** first build every stage as a short version (about 60 s), make the whole game playable, and only then extend stages if time remains.

---

## 7. The five stages

**Stage rhythm (identical every time):** arrive -> optional short chat with the stage NPC -> find the **key** -> open the **gate** -> hero dialogue -> hero fight -> point activates -> world map.

Two presentation modes (see section 11): **Open** (outdoor, with the 2.5D depth feel) and **Interior** (dark, 2D, lantern light).

### Stage 1 — Ashvale Village (Open) — TUTORIAL, point A
- The tutorial is **guided by on-screen prompts**: "Move: WASD", "Talk: E", "Attack: Space".
- Chat with **Mira** (the king's daughter; 2 lines: she asks if her father will stay with her forever), **Oswin** (1-2 lines), and **Pip** the fox, who holds the **key**. (Pip leads or hints toward the key.)
- Open the gate. Hero: **Captain Brannic**.
- Brannic pattern: **charges** at the king in a straight line, pauses, charges again.
- Teaches: move, talk, pick up key, open gate, attack, hero fight, point activation.

### Stage 2 — Whispering Wood (Open), point C
- NPC **Fenn** (elf child) shows a **hidden path** to the key (a bush that can be pushed or a path revealed after talking).
- Hero: **Sylwen** (elf archer). Pattern: **fires aimed arrows**, repositions between volleys.

### Stage 3 — Hollow Cave (Interior), point E
- NPC **Dorrin** (dwarf miner) gives the **lantern**. The cave is dark: the lantern is the only light and reveals the key.
- Hero: **Grum** (stone guardian). Pattern: slow **stomp that sends shockwave rings** outward; the king must find the gaps.

### Stage 4 — Lake Temple (Interior), point B
- NPC **Marla** (fisherwoman) gives a hint for a **simple puzzle**: step on 3 floor switches in the right order to raise the gate. (Keep it very simple: 3 switches, hint tells the order.)
- Hero: **Nerith** (tide witch). Pattern: **water orbs that circle** her, then fly outward.

### Stage 5 — The Castle (Interior), point D
- No helpful NPC. The key is simply guarded by the long corridor.
- Hero: **Sir Cassian**. Pattern: **combines Brannic's charge and a sword-wave**. The hardest fight, but still short.
- After this fight: point D activates, then the closing line D-A, then the ending scene begins.

---

## 8. Hero dialogue (exact text; English shown here, Arabic version and all other text in `TEXTS.md`)

Each hero has a different number of lines, 2 to 5 max. Lines alternate between the hero and the king. Show with a typewriter effect, dialogue box with speaker name.

**Hero 1 — Captain Brannic (2 lines)**
1. BRANNIC: "Majesty, the villagers are afraid. Please, stop this."
2. KING: "Stand aside, Captain. Death took my queen. It will not take my daughter."

**Hero 2 — Sylwen (4 lines)**
1. SYLWEN: "The trees wither wherever your star touches the earth."
2. KING: "Let them. I will not bury another person I love."
3. SYLWEN: "Then you will bury a whole kingdom."
4. KING: "Then I will mourn it forever."

**Hero 3 — Grum (3 lines)**
1. GRUM: "I have... guarded this cave... a thousand winters."
2. KING: "Then rest, old friend. Your watch is over."
3. GRUM: "A watch... is never over... while someone still breathes behind you."

**Hero 4 — Nerith (4 lines)**
1. NERITH: "The lake has gone silent, my king. Even the fish know what you plan."
2. KING: "And what do I plan?"
3. NERITH: "To trade every living soul for one more year. And then another."
4. KING: "Whatever it costs. My daughter will not die."

**Hero 5 — Sir Cassian (5 lines)**
1. CASSIAN: "I held you the day you were born, Veyron."
2. CASSIAN: "I walked behind you at your mother's funeral. I will not watch you build a bigger one."
3. KING: "Cassian, please. Stand down."
4. CASSIAN: "No one lives forever, my boy. That is why we love."
5. KING: "Then forgive me, old friend."

**NPC chats (max 2 lines each, optional, skippable):** short, warm, and slightly foreshadowing. Example Mira: "Father, will you stay with me forever?" / KING: "Always."

---

## 9. The ending scene (about 60 s) — the most important minute

1. After the fifth point, the star **closes with a flash**. Screen goes white, then a low hum.
2. From across the map, glowing **souls rise** and stream into the **bottle**. Each soul is the **sprite of a character the player met**, tinted white with a soft glow (reuse the character sprites; no extra art needed). Order: Mira last.
3. Cut to the empty **throne room**. The bottle is full and glowing. Prompt: **"Hold E to drink."**
4. **The player must hold the button** while the glow fades from the bottle and the king's own sprite becomes pale. (Releasing early makes the bar drop; the game does not continue until it is done.)
5. Silence. The empty castle. Text appears slowly: **"You are immortal."** Pause. **"Forever is a long time to be alone."**
6. Fade to Credits, then back to Title.

Music: warm theme in stage 1, gradually thinner and colder each stage, and near silence in the ending.

---

## 10. Scope: MUST / SHOULD / COULD

Deadline is 14 December and the team has only about 3 days with AI help. **Never start a lower level before the level above works.**

**MUST (the game is not submitted without these):**
- Title, settings (with English/Arabic switch), death screen, pause, credits screen, `CREDITS.md`
- All text in both English and Arabic (`TEXTS.md`)
- Stage 1 tutorial fully playable
- Stages 2-5: key, gate, hero dialogue, hero fight, point activation
- World map with star lines, HUD bottle and hearts
- Ending scene with soul stream and "Hold E to drink"
- Game runs in the browser, deployed link, GitHub repo with sprites

**SHOULD (makes it impressive):**
- Screen shake, hit-stop, particles, glow on souls and star
- 2.5D depth feel in Open stages (depth sorting, shadows, parallax clouds)
- Lantern light effect in Interior stages
- Music that changes by stage, sound effects for every action
- NPC chats

**COULD (only if everything above is done):**
- True side-view platforming caves
- Extra hero attack patterns
- Mini animations for each NPC
- Hand-drawn ending illustrations

**Cut order if time runs out:** (1) NPCs from stages 2-4, (2) lantern/puzzle details, (3) particles, (4) music variations.

---

## 11. Visual direction

**Style:** consistent 2D pixel art, fantasy. Pick ONE pixel size (for example 16x16 or 32x32 tiles) and keep everything at that scale.

**Palette by stage:** warm greens and golds (village) -> deep greens (wood) -> blue-black (cave) -> teal (lake) -> cold gray and purple (castle) -> near black and white (ending).

**Modes:**
- **Open (2.5D feel):** top-down view with depth sorting (things lower on screen draw in front), soft shadows under characters, tall trees and walls that can hide the player's feet, 2-3 parallax cloud layers.
- **Interior (2D):** darker, closer camera, radial lantern light around the king, no parallax. Transitions between Open and Interior use a short door/fade effect.

**Art sources (strict):**
1. **No AI-generated visuals. Ever.**
2. Free asset packs with a license that allows use in a competition, in ONE consistent style, with every pack credited in `CREDITS.md` and in the game.
3. Hand-made by the team: king sprite (if no pack character fits), the **bottle**, the **kingdom map**, the **star UI**, title logo.
4. Do not use characters, sprites or designs from existing games or anime.

---

## 12. Technical direction (details go in ARCHITECTURE.md)

- Phaser 4 (latest 4.x, at the time of writing 4.3.0), TypeScript, Vite. The coder must check the Phaser 4 documentation and never invent API methods.
- Everything content-related is **data**: stages, dialogue, heroes, NPCs are config objects or JSON files; logic never contains "if stage == 3".
- One `config` file for all balance numbers.
- **Text and languages (English + Arabic):** no visible text is hard-coded; everything goes through a text system with keys (`en.json`, `ar.json`). Arabic is right-to-left and needs an Arabic-capable web font (credit it). **Day-1 test:** render an Arabic sentence with the typewriter effect and word wrap. If it breaks inside the canvas, fall back to an HTML text overlay above the canvas for dialogue and menus, because the browser handles Arabic perfectly.
- Small systems (input, dialogue, combat, hero AI, bottle/star state, stage loader, audio), each under about 200 lines.
- `?debug` in the URL: jump to any stage, show hitboxes and FPS, skip dialogue.
- Smooth play is a requirement: stable 60 FPS, no stutters, pooled projectiles.
- Git: small commits, build must pass before every commit, `main` always playable, deploy a playable link early.

---

## 13. Decisions and open questions

**Decided:**
- The 4-minute limit is per stage (confirmed with the organizers).
- In-game text: English and Arabic, with a language switch in Settings.
- Deadline: 14 December, 23:00 Algeria time. Internal submission target: 14 December, 18:00.
- One movement system: Open areas with a 2.5D feel (depth, shadows, parallax) and dark 2D Interiors. True side-view is a COULD item.

**Open (human to answer, then move up to "Decided"):**
1. Are code-drawn effects (glow, particles, lights) allowed as "visuals made without AI"? Assumed yes, since they are code effects, not AI-generated images. Worth one question to the organizers.
2. Is the king sprite hand-made or taken from a pack?
3. The Arabic title "عين الحقيقة" is a proposal. Confirm it or replace it.

---

## 14. Adventure update (decided by the human, 14 Dec 2026)

The human asked for more adventure, humour, puzzles and a deeper fight. This section overrides sections 4 and 7 where they disagree. Plan and numbers: `docs/plans/phase-5-adventure.md`.

- **Waves before the boss.** A stage may hold `encounters`: a trigger (a zone, or a stage event plus a delay) and a list of waves of ordinary enemies (angry villagers, flame imps, lions, a big lion). These are the "ordinary people of the kingdom" of section 1, played for laughs: they shout silly lines.
- **Coins and powers.** Every enemy drops coins. Coins fill a level bar; each level pauses the game and offers **three powers**, the player picks one. Powers last until the end of the stage (they reset on the next stage and on a retry). The coin total is kept for the run.
- **Fighting.** Soul bolts aim at the nearest enemy in range (otherwise the facing). **Shift dashes** with a short invulnerability. Powers add multishot, pierce, damage, fire rate, bolt size, speed, healing, coin magnet and orbiting souls.
- **Puzzles in stage 1.** Pip the fox steals the key and must be caught. The gate is sealed by runes: watch the order, shoot the runes in that order; a wrong rune summons two flame imps.
- **Brannic** has more health (the king has powers now) and calls one wave of guards during the fight.
- **Title screen**: a living code-drawn backdrop and a funny chase across the bottom.

---

## 15. Phase 6 requests (decided by the human, 14 Dec 2026, 16:30)

The human asked for these in one list; they override earlier sections where they disagree. Plan: `docs/plans/phase-6-requests.md`.

- **The 4-minute cap is ignored for stage 1** (the human's choice): stage 1 becomes a longer journey.
- **The mouse is used in play:** the left button swings a sword toward the mouse (section 4 said "mouse only for menus").
- **New powers:** Royal Thunder, Loyal Spirits, Blade Whirl, Royal Shield. **Heart potions** lie on the road.
- **Stage 1:** start with Mira and Oswin, then three wave areas joined by roads with a few enemies, then Pip, the seal and Brannic. A door leads to a side cave.
- **Training ground** before stage 1 with a big tutorial box; **Controls** (list and rebinding) and **Difficulty** in Settings; a **minimap** and a **full kingdom map** in play.


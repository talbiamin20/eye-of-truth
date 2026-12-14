# Phase 6 plan: the human's feature list (14 Dec 2026, 16:30)

Branch: `phase-5-adventure` (continued). Asked for by the human in one message; order chosen by the human ("fighting first"). The human also decided to **ignore the 4-minute stage cap** for stage 1 (GAME_DESIGN section 15). One commit per part; the game stays playable after each.

Rules that still apply: no new art (code-drawn shapes or credited sheets already in the repo), every number in `config.ts`, every visible line an I18n key in `docs/TEXTS.md` and both JSON files, build before commit.

## Tasks

- **F.1 Sword, new powers, heal pickups.** Left mouse button swings a sword toward the mouse (`Sword`): a wedge hit on enemies and the hero, code-drawn slash. Four new power cards: Royal Thunder (lightning on the nearest enemies, one more per pick), Loyal Spirits (two ghosts that fly at enemies and strike), Blade Whirl (a ring of blades now and then), Royal Shield (a bubble eats one hit, grows back) (`KingPowers`, `Spirits`, King). Heart potions on the road (`heals` in the stage data, `HealPickups`; the credited `heart_potion.png`). Acceptance: click swings and hurts; each new card works when picked; a wounded king walking over a potion gets a heart back.
- **F.2 Longer stage 1.** Village start with Mira and Oswin, then a walk to area 1 (wave 1, more enemies), a walk to area 2 (wave 2), a walk to area 3 (wave 3), with small groups of enemies on the roads between, then Pip, seal, Brannic. Map widened by script from the designer's map.
- **F.3 Training ground.** A short training scene before stage 1: a big tutorial box teaches every key (move, dash, bolt, sword, talk, pause) one at a time and waits until the player does it.
- **F.4 Settings: controls and difficulty.** A Controls screen lists every key and lets the player change them; a Difficulty choice (Easy / Normal / Hard) changes hearts, enemy damage and enemy health.
- **F.5 Minimap and kingdom map.** A small map in a corner while playing (walls, king, enemies, NPCs, gate); a key opens the full kingdom map with the five places and which ones are done.
- **F.6 Side quest: the cave.** A door in stage 1 leads to a small cave room (enemies, a chest with coins and a potion), and back out.

# Credits

Every external asset (art, audio, font) must be listed here: name, author, license, link, files used.
Last checked against the code: 14 December 2026 (Task S.4, audio).

Built with **Phaser (MIT)**.

## Engine and libraries

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Phaser | Phaser / Richard Davey and contributors | MIT | https://phaser.io | `phaser` 4.3.0 (npm dependency, bundled by Vite) |

## Fonts

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Cairo | The Cairo Project Authors | SIL Open Font License 1.1 | https://fontsource.org/fonts/cairo (package `@fontsource/cairo`) | Weights 400 and 700, Latin and Arabic subsets |

## Art in use (loaded by the game)

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | Characters: `walk.png` and `idle.png` of `public/assets/characters/` king, mira, brannic, oswin, fenn, dorrin, marla, nerith, cassian, soul, sylwen (32x32, from `NinjaBlue`); `grum/idle.png` (50x50, from `GiantFlam`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/key.png` (from `Treasure_GoldKey.png`): the key pickup and the HUD key icon; `public/assets/items/arrow.png` (from `Projectile_Arrow.png`): Sylwen's and Cassian's arrows |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | Tilesets, 16x16: `public/assets/tiles/ninja/TilesetFloor.png`, `TilesetFloorDetail.png`, `TilesetNature.png`, `TilesetHouse.png` (stage 1 and 2 maps), `TilesetWater.png` (stage 4 map) |
| Craftpix free Dungeon pack | Craftpix | Craftpix free license (https://craftpix.net/file-licenses/) | https://craftpix.net | Tileset, 16x16: `public/assets/craftpix/dungeon/PNG/walls_floor.png` (stage 3 and 5 maps). See the licence warning below |

## AI-generated pictures

Allowed for backgrounds and menus by the human's decision of 14 December 2026 (AGENTS.md, clarification 7). No AI-generated character sprites are used in play.

| Name | Made by | Tool | Files used |
|---|---|---|---|
| Throne room at night (title screen background) | The Eye of Truth team | Google Gemini (AI image generation) | `public/assets/ui/title_bg.jpg` (resized to 1280x720). Title, tagline and buttons are drawn by the game over it, not part of the picture. Also shown dimmed behind Settings and Credits |
| Kingdom world map (Tab map and the map between stages) | The Eye of Truth team | Google Gemini (AI image generation) | `public/assets/map/kingdom_map.jpg` (resized to 1280x720). The words in the original picture (title, subtitle, ribbon, compass letters) were painted out; the title and place names are drawn by the game over it |

## Audio in use

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | 8 music tracks in `public/assets/audio/music/` and 15 sound effects in `public/assets/audio/sfx/`, renamed; the pack file of each is listed in `docs/AUDIO.md` |

The five stage maps (`public/assets/levels/stage1.json` to `stage5.json`) were drawn in Tiled by the team's designer.

Drawn in code, not external assets (`src/systems/PlaceholderTextures.ts`): the hearts, the soul bolt,
the gate, the star point, the kingdom map screen, the test-room tiles and the `tiled_test` tiles.
These are placeholders, not final art. Also drawn in code: the switches, the hero projectiles (orbs, embers), the bottle, the cave darkness, the menus' star and the ending's throne room.

## Imported, not used by the game yet

These files are in the repository but no code loads them. They are waiting for Phase 3 and later.

| Name | Author | License | Link | Files |
|---|---|---|---|---|
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | every PNG in `public/assets/characters/<id>/` (sheets such as `walk.png`, `idle.png`, `attack.png`, `dead.png`, `hit.png`, `face.png`; `pip/spritesheet.png` is from the `Hyena` animal and still unchecked) for grum_minion, lion, pip, samurai, soul_big, villager4; plus the other sheets (`attack.png`, `dead.png`, `face.png`, `hit.png`) of the characters in use |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/heart_potion.png` (from `Potion_Heart.png`), `bottle_empty.png` (from `Potion_EmptyPot.png`), `bottle_full.png` (from `Potion_LifePot.png`), `chest.png` (from `Treasure_LittleTreasureChest.png`) |
| Craftpix free packs: Dungeon, Undead, Basic pixel art UI | Craftpix | Craftpix free license (https://craftpix.net/file-licenses/) | https://craftpix.net | `public/assets/craftpix/dungeon/PNG/*` except `walls_floor.png` (in use, above), `craftpix/undead/PNG/*`, `craftpix/ui/PNG/*` (each folder keeps its own `License.txt` / `readme.txt`) |

**Licence warning:** the Craftpix licence does not allow redistribution. If the
repository is public, these folders must be removed or gitignored before the
deadline, unless the organizers accept a private repo. Vite also copies all of
`public/` into `dist/`, so a deploy publishes them too. Stages 3 and 5 now load
`walls_floor.png`, so removing it would break those two maps.

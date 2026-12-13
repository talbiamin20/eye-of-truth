# Credits

Every external asset (art, audio, font) must be listed here: name, author, license, link, files used.

Built with **Phaser (MIT)**.

## Fonts

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Cairo | The Cairo Project Authors | SIL Open Font License 1.1 | https://fontsource.org/fonts/cairo (package `@fontsource/cairo`) | Weights 400 and 700, Latin and Arabic subsets |

## Engine and libraries

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Phaser | Phaser / Richard Davey and contributors | MIT | https://phaser.io | `phaser` 4.3.0 (npm dependency, bundled by Vite) |

## Art and audio

The test-room tiles, the hearts, the bolt and the gate are still drawn in code
(`src/systems/PlaceholderTextures.ts`) and are placeholders, not final art.
Every asset added later must be credited here in the same commit.

**In use by the game since Task 2.1:** the `walk.png` and `idle.png` sheets of
`king` and `mira` (16x16 frames). **Since Task 2.8:** `brannic/walk.png`,
`brannic/idle.png`, `oswin/walk.png`, `oswin/idle.png`, `items/key.png` and the
four tilesets of the stage 1 map.

The files below are imported. The rest of the 19 character folders is waiting
for the tasks that wire them in (Task 2.4 heroes, Task 2.8 art).

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/characters/<id>/` — `walk.png`, `idle.png`, `attack.png`, `dead.png`, `face.png` for 19 characters (king, mira, brannic, cassian, dorrin, fenn, grum, grum_minion, lion, marla, nerith, oswin, pip, samurai, soul, soul_big, sylwen, villager4). Used on screen so far: `king/walk.png`, `king/idle.png`, `mira/walk.png`, `mira/idle.png`, `brannic/walk.png`, `brannic/idle.png`, `oswin/walk.png`, `oswin/idle.png` |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/key.png` (from `Treasure_GoldKey.png`). On screen: the key pickup and the HUD key icon |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/tiles/ninja/TilesetFloor.png`, `TilesetFloorDetail.png`, `TilesetNature.png`, `TilesetHouse.png` (16x16 tiles). On screen: the stage 1 map (`public/assets/levels/stage1.json`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/arrow.png` (from `Projectile_Arrow.png`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/heart_potion.png` (from `Potion_Heart.png`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/bottle_empty.png` (from `Potion_EmptyPot.png`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/bottle_full.png` (from `Potion_LifePot.png`) |
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/items/chest.png` (from `Treasure_LittleTreasureChest.png`) |
| Craftpix free packs: Dungeon, Undead, Basic pixel art UI | Craftpix | Craftpix free license (https://craftpix.net/file-licenses/) | https://craftpix.net | `public/assets/craftpix/dungeon/PNG/*`, `craftpix/undead/PNG/*`, `craftpix/ui/PNG/*` (each folder keeps its own `License.txt` / `readme.txt`) |

**Licence warning:** the Craftpix licence does not allow redistribution. If the
repository is public, these folders must be removed or gitignored before the
deadline, unless the organizers accept a private repo.


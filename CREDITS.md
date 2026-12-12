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

No external art or audio is used by the game yet. Every sprite, tile and HUD
icon on screen is drawn in code (`src/systems/PlaceholderTextures.ts`) and is a
placeholder, not final art. Every asset added later must be credited here in
the same commit.

The files below are imported and waiting for the tasks that wire them in
(Task 2.1 onward).

| Name | Author | License | Link | Files used |
|---|---|---|---|---|
| Ninja Adventure Asset Pack | Pixel-Boy | CC0 1.0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack | `public/assets/characters/<id>/` — `walk.png`, `idle.png`, `attack.png`, `dead.png`, `face.png` for 19 characters (king, mira, brannic, cassian, dorrin, fenn, grum, grum_minion, lion, marla, nerith, oswin, pip, samurai, soul, soul_big, sylwen, villager4) |
| Craftpix free packs: Dungeon, Undead, Basic pixel art UI | Craftpix | Craftpix free license (https://craftpix.net/file-licenses/) | https://craftpix.net | `public/assets/craftpix/dungeon/PNG/*`, `craftpix/undead/PNG/*`, `craftpix/ui/PNG/*` (each folder keeps its own `License.txt` / `readme.txt`) |

**Licence warning:** the Craftpix licence does not allow redistribution. If the
repository is public, these folders must be removed or gitignored before the
deadline, unless the organizers accept a private repo.


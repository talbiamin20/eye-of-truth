# ASSETS.md — Eye of Truth

Which art file is used for which character, and how to cut it.
Written 12 Dec 2026. Sizes come from a scan of the downloaded packs (a guess by divisibility), so every "VERIFY" item must be checked by looking at the image before relying on it.

## 1. Rules

- World is 16 px: `TILE_SIZE = 16`, `WORLD_ZOOM = 4`. All characters below are 16x16 frames unless stated.
- Main art pack: **Ninja Adventure Asset Pack** by Pixel-Boy, license CC0. Safe to keep in a public repo.
- **Craftpix free assets** may NOT be redistributed. Do not commit any Craftpix file to a public repo until the organizers confirm a private repo is accepted. Until then use them locally only (put them in `.gitignore`).
- Copy ONLY the files the game uses into `public/assets/`. Never copy a whole pack.
- Every file used gets a row in `CREDITS.md` in the same commit.
- Do not edit, recolor or redraw art without telling the human.
- Placeholders from Task 1.1 stay until a character is switched to its real sprite.

## 2. Folder layout in the repo

```
public/assets/characters/<id>/
    walk.png   idle.png   attack.png   dead.png   face.png   (renamed copies of the pack files)
```

`<id>` is a lowercase id from the table in section 4 (for example `king`, `mira`, `grum`).

## 3. Standard 16x16 character files (Ninja Adventure)

Every folder of a normal character has these files:

| Pack file | Size | Frames |
|---|---|---|
| `SeparateAnim/Walk.png` | 64x64 | 4 columns x 4 rows. **Columns are directions** (down, up, left, right), rows are the walk frames. Checked on 12 Dec 2026 |
| `SeparateAnim/Idle.png` | 64x16 | **4 directions, 1 frame each**, same column order. Not a 4-frame cycle |
| `SeparateAnim/Attack.png` | 64x16 | 4 directions, 1 frame each, same column order |
| `SeparateAnim/Dead.png` | 16x16 | 1 frame (VERIFY) |
| `SeparateAnim/Jump.png`, `Item.png`, `Special1.png`, `Special2.png` | small | not needed now |
| `SpriteSheet.png` | 64x112 | all of the above in one sheet (7 rows of 16 px). Not used |
| `Faceset.png` | 38x38 | portrait for the dialogue box (optional, SHOULD level) |

**Sheet layout (important).** The sheets are cut in COLUMNS, not rows: every column is one facing direction in the order down, up, left, right, and the rows are the animation frames. Phaser numbers the frames of a spritesheet row by row, so the four frames of one direction are `column, column + 4, column + 8, column + 12`. Confirmed by opening the images: column 0 is the front view, column 1 the back of the head, and columns 2 and 3 are mirrors (2 faces left, 3 faces right).

Loading rule: `frameWidth: 16, frameHeight: 16`, keys `<id>-walk`, `<id>-idle`, `<id>-attack`, `<id>-dead`, `<id>-face`.
Animation keys: `<id>-walk-down`, `<id>-walk-up`, `<id>-walk-left`, `<id>-walk-right`, `<id>-idle`, `<id>-attack`.
Because the idle sheet has one frame per direction, the game also uses `<id>-idle-down/up/left/right` (one frame each) plus `<id>-idle` (the down frame) for a character that never turns.
Walk animation: 4 frames, 8 fps, repeat forever.

## 4. Character table

| Id | Who | Pack folder | Type | Note |
|---|---|---|---|---|
| `king` | King Veyron | `KnightGold` | normal 16 | the player |
| `mira` | Mira | `Princess` | normal 16 | NPC |
| `oswin` | Oswin | `OldMan3` | normal 16 | NPC |
| `pip` | Pip (fox) | `Hyena` | animal | TEMPORARY. Sheet is 28x13, VERIFY what it contains |
| `brannic` | Captain Brannic, hero 1 | `Knight` | normal 16 | charge pattern |
| `sylwen` | Sylwen, hero 2 | `NinjaBlue` | big 32 | see section 5 |
| `grum` | Grum, hero 3 | `GiantFlam` | boss | see section 5 |
| `grum_minion` | flame followers of Grum | `characters/Flam` | normal 16 | optional |
| `nerith` | Nerith, hero 4 | `Shaman` | normal 16 | water orbs |
| `cassian` | Sir Cassian, hero 5 | `Knight` (or `GiantBlueSamurai`) | normal 16 | human decides later |
| `fenn` | Fenn | `Villager` | normal 16 | NPC |
| `dorrin` | Dorrin | `Villager2` | normal 16 | NPC |
| `marla` | Marla | `Villager3` | normal 16 | NPC |
| `villager4` | spare | `Villager4` | normal 16 | extra |
| `soul` | souls in the ending | `Spirit` | normal 16 | ending scene |
| `soul_big` | big soul | `GiantSpirit` | boss | ending scene |

Brannic and Cassian share `Knight`. If that looks bad, switch Cassian to `GiantBlueSamurai` (section 5) or ask the human.

## 5. Non-standard sheets (VERIFY each by opening the image)

**NinjaBlue (Sylwen)** — frames are 32x32, not 16x16.
- `Separate/Walk.png` 128x128, `Idle.png` 128x128, `Attack.png` 128x128: 4 columns x 4 rows, rows are directions (order VERIFY).
- `Separate/Hit.png` 128x64: 4 x 2. `Separate/Dead.png`: unclear, VERIFY.
- Display note: she is bigger than the 16 px characters. Check that her hitbox is about 12x12 and her origin is at the feet.

**GiantFlam (Grum)** and **GiantSpirit** — the scan could not read the frames.
- `Idle.png` is 250x50: probably 5 frames of 50x50. `Hit.png` is 150x50: probably 3 frames of 50x50. VERIFY.
- No walk or attack animation. Grum attacks by code-drawn rings, so use Idle while attacking and Hit when damaged.
- `Faceset.png` 38x38.

**GiantBlueSamurai** (optional, for Cassian)
- `Idle.png` and `Walk.png`: 576x48, 12 frames of 48x48.
- `Hit.png`: 384x48, 8 frames of 48x48.
- `AttackLeft.png`, `AttackRight.png`: 384x96, 4 frames of 96x96.
- `ChargeLeft.png`, `ChargeRight.png`: 288x96, 3 frames of 96x96.

## 6. Data file

Do not hard-code frames in scenes. `src/data/characters.ts` maps each id to:

```ts
{
  id, folder, frameWidth, frameHeight,
  origin: { x, y },                                   // 0.5 / 1 = feet, so depth can be `y`
  hitbox: { w, h, offsetX, offsetY },                 // in texture pixels, at the feet
  animations: {
    'walk-down': { key: '<id>-walk-down', texture: '<id>-walk', frames: [0, 4, 8, 12], frameRate: 8, repeat: -1 },
    ...
    idle: { key: '<id>-idle', texture: '<id>-idle', frames: [0], frameRate: 8, repeat: -1 }
  }
}
```

`frames` is an explicit list of frame indexes, not a `[start, end]` range, because a direction is a column of the sheet. `texture` names the sheet the frames come from (`<id>-walk` or `<id>-idle`).

Scenes ask for `characters[id]` and never mention file names. `walkSheet(id)` and `idleSheet(id)` are the only places that build a texture key.

Only the characters listed in `characters.ts` are downloaded by `BootScene`, so add an entry when a new character enters a stage.

## 7. Tiles (to be filled when the designer chooses)

Ninja Adventure tilesets (exterior, interior, village, water, world map): copy the chosen files and list them here.

Craftpix 16 px tilesets, usable for cave and castle ONLY after the organizers confirm the repo rule:

| File | Size | Grid |
|---|---|---|
| Dungeon `PNG/walls_floor.png` | 208x368 | 16 px, 13 x 23 |
| Dungeon `PNG/doors_lever_chest_animation.png` | 160x192 | 32 px, 5 x 6 |
| Dungeon `PNG/fire_animation.png` | 176x288 | animated torch and fire |
| Dungeon `PNG/water_detilazation_v2.png` | 688x576 | 16 px, 43 x 36 |
| Undead `PNG/Details.png` | 576x176 | 16 px, 36 x 11 |
| Undead `PNG/Ground_rocks.png` | 496x592 | 16 px, 31 x 37 |
| Undead `PNG/Objects.png` | 768x704 | 64 px objects, 12 x 11 |
| Undead `PNG/Water_coasts.png` | 1056x256 | 32 px, 33 x 8 |

Do NOT use: Craftpix village, fields, island kit (all 32 px), Craftpix characters (64 px frames), explosion sprites (128 px frames, too big).
UI: the Craftpix "Basic pixel art UI" files are 16 px based (`Buttons.png`, `Icons.png`, `Main_menu.png`, `Inventory.png`, `Main_tiles.png`) and fit the game, with the same license warning. Text in the UI is always Cairo, never the pack font.

## 8. Credits to write in CREDITS.md

| Asset | Author | License | Link |
|---|---|---|---|
| Ninja Adventure Asset Pack (characters, tiles, audio used) | Pixel-Boy | CC0 | https://pixel-boy.itch.io/ninja-adventure-asset-pack |
| Craftpix free packs actually used (if any) | Craftpix | Craftpix free license | https://craftpix.net/file-licenses/ |

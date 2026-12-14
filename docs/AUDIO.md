# AUDIO — sounds and music in the game

All files come from the **Ninja Adventure Asset Pack** by Pixel-Boy (CC0 1.0, https://pixel-boy.itch.io/ninja-adventure-asset-pack), `Audio/` folder, taken from the team's `assests-for-game/ready2/audio` copy and renamed. Keys are used in `src/systems/AudioSystem.ts`.

| Key | File in `public/assets/audio/` | Pack file | Use |
|---|---|---|---|
| music_title | music/title.ogg | Musics/38 - Intro.ogg | Title, settings, credits from the title |
| music_village | music/village.ogg | Musics/4 - Village.ogg | Stage 1 |
| music_wood | music/wood.ogg | Musics/13 - Mystical.ogg | Stage 2 |
| music_cave | music/cave.ogg | Musics/2 - The Cave.ogg | Stage 3 |
| music_temple | music/temple.ogg | Musics/12 - Temple.ogg | Stage 4 |
| music_castle | music/castle.ogg | Musics/10 - Dark Castle.ogg | Stage 5 |
| music_boss | music/boss.ogg | Musics/17 - Fight.ogg | Every hero fight |
| music_end | music/end.ogg | Musics/7 - Sad Theme.ogg | Ending (stops when the king drinks) |
| sfx_bolt | sfx/bolt.wav | Sounds/Magic & Skill/Magic2.wav | Soul bolt (throttled) |
| sfx_key | sfx/key.wav | Sounds/Bonus/Coin.wav | Key picked up |
| sfx_gate | sfx/gate.wav | Jingles/Secret2.wav | Gate opens (key or switches) |
| sfx_hit | sfx/hurt.wav | Sounds/Hit & Impact/Hit1.wav | The king loses a heart |
| sfx_hero_hit | sfx/hero_hit.wav | Sounds/Hit & Impact/Impact.wav | A bolt hits a hero |
| sfx_die | sfx/die.wav | Jingles/GameOver.wav | The king falls |
| sfx_point | sfx/point.wav | Jingles/Success2.wav | Kingdom map after a point |
| sfx_hero_down | sfx/hero_down.wav | Jingles/Success4.wav | A hero is defeated |
| sfx_switch | sfx/switch.wav | Sounds/Menu/Accept4.wav | Right floor switch |
| sfx_wrong | sfx/wrong.wav | Sounds/Alert/Alert2.wav | Wrong switch order |
| sfx_menu_move | sfx/menu_move.wav | Sounds/Menu/Move1.wav | Menu cursor and values |
| sfx_menu_select | sfx/menu_select.wav | Sounds/Menu/Accept5.wav | Menu choice |
| sfx_star | sfx/star.wav | Sounds/Magic & Skill/Spirit.wav | Ending: the star closes |
| sfx_lantern | sfx/lantern.wav | Sounds/Bonus/PowerUp1.wav | Dorrin gives the lantern |
| sfx_drink | sfx/drink.wav | Sounds/Magic & Skill/Heal.wav | Ending: the bottle is drunk |

Volumes: `MUSIC_VOLUME` and `SFX_VOLUME` in `src/config.ts` are the defaults; the Settings screen changes and saves them. `M` mutes everything.

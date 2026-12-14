import Phaser from 'phaser';

// Cairo (SIL OFL 1.1, see CREDITS.md): Latin and Arabic, regular and bold.
import '@fontsource/cairo/latin-400.css';
import '@fontsource/cairo/latin-700.css';
import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-700.css';

import './style.css';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { ControlsScene } from './scenes/ControlsScene';
import { CreditsScene } from './scenes/CreditsScene';
import { DeathScene } from './scenes/DeathScene';
import { EndingScene } from './scenes/EndingScene';
import { KingdomMapScene } from './scenes/KingdomMapScene';
import { MapScene } from './scenes/MapScene';
import { PauseScene } from './scenes/PauseScene';
import { PowerChoiceScene } from './scenes/PowerChoiceScene';
import { SettingsScene } from './scenes/SettingsScene';
import { StageScene } from './scenes/StageScene';
import { TitleScene } from './scenes/TitleScene';
import { UIScene } from './scenes/UIScene';
import { Debug } from './systems/Debug';

const game = new Phaser.Game({
    type: Phaser.AUTO,
    render: {
        smoothPixelArt: true
    },
    scale: {
        parent: 'game',
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: false
        }
    },
    scene: [
        BootScene,
        TitleScene,
        StageScene,
        UIScene,
        MapScene,
        EndingScene,
        PauseScene,
        PowerChoiceScene,
        ControlsScene,
        KingdomMapScene,
        DeathScene,
        SettingsScene,
        CreditsScene
    ]
});

// Debug only: the running game, for checks from the browser console.
if (Debug.active) {
    (window as unknown as { game: Phaser.Game }).game = game;
}

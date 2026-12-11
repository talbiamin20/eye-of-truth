import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, WORLD_ZOOM } from '../config';

/**
 * The playable world. For now it only shows a dark green placeholder and
 * launches the UI scene; the real room comes from data in Task 1.4.
 */
export class StageScene extends Phaser.Scene {
    constructor () {
        super('Stage');
    }

    create (): void {
        // Placeholder world, larger than one screen. Code-drawn only, no art.
        this.add.rectangle(0, 0, GAME_WIDTH * 2, GAME_HEIGHT * 2, 0x1e3b26).setOrigin(0, 0);

        this.cameras.main.setZoom(WORLD_ZOOM);

        this.scene.launch('UI');
    }
}

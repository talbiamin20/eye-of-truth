import Phaser from 'phaser';
import { WORLD_ZOOM } from '../config';
import testRoomJson from '../data/stages/test_room.json?raw';
import { loadStage } from '../systems/StageLoader';
import type { StageData } from '../systems/StageLoader';

/**
 * The playable world. Builds the current stage from its data file.
 */
export class StageScene extends Phaser.Scene {
    constructor () {
        super('Stage');
    }

    create (): void {
        // JSON.parse returns any; StageLoader owns the shape of stage data.
        const data = JSON.parse(testRoomJson) as StageData;
        const stage = loadStage(this, data);

        this.physics.world.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setZoom(WORLD_ZOOM);
        // Show the middle of the room until the camera follows the king (Task 1.5).
        this.cameras.main.centerOn(stage.widthPx / 2, stage.heightPx / 2);

        this.scene.launch('UI');
    }
}

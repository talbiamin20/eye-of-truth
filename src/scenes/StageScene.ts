import Phaser from 'phaser';
import { WORLD_ZOOM } from '../config';
import testRoomJson from '../data/stages/test_room.json?raw';
import { King } from '../entities/King';
import { InputSystem } from '../systems/InputSystem';
import { loadStage } from '../systems/StageLoader';
import type { StageData } from '../systems/StageLoader';

// Camera follow smoothing (the portion of the distance closed each frame at
// 60 fps in Phaser 4). Presentation tuning, not a balance number.
const CAMERA_FOLLOW_LERP = 0.1;

/**
 * The playable world. Builds the current stage from its data file.
 */
export class StageScene extends Phaser.Scene {
    private king: King | null = null;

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

        const inputSystem = new InputSystem(this);
        const king = new King(this, stage.kingSpawn.x, stage.kingSpawn.y, inputSystem);
        this.king = king;
        this.physics.add.collider(king, stage.walls);

        // roundPixels=true: startFollow defaults it to false, and rounding the
        // camera origin avoids jitter for a pixel-art world at integer zoom.
        this.cameras.main.startFollow(king, true, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP);

        this.scene.launch('UI');
    }

    update (): void {
        this.king?.updateMovement();
    }
}

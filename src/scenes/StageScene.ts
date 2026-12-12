import Phaser from 'phaser';
import { WORLD_ZOOM } from '../config';
import testRoomJson from '../data/stages/test_room.json?raw';
import { King } from '../entities/King';
import { SoulBoltPool } from '../entities/SoulBolt';
import { Debug } from '../systems/Debug';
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
    private inputSystem: InputSystem | null = null;
    private bolts: SoulBoltPool | null = null;

    /** The UI announces dialogue state on this scene's emitter (see UIScene). */
    private readonly onDialogueStarted = (): void => {
        if (this.inputSystem) {
            this.inputSystem.enabled = false;
        }
    };

    private readonly onDialogueFinished = (): void => {
        if (this.inputSystem) {
            this.inputSystem.enabled = true;
        }
    };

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

        this.inputSystem = new InputSystem(this);
        this.listenForDialogue();
        const king = new King(this, stage.kingSpawn.x, stage.kingSpawn.y, this.inputSystem);
        this.king = king;
        this.physics.add.collider(king, stage.walls);
        this.bolts = new SoulBoltPool(this, stage.walls);

        // roundPixels=true: startFollow defaults it to false, and rounding the
        // camera origin avoids jitter for a pixel-art world at integer zoom.
        this.cameras.main.startFollow(king, true, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP);

        this.scene.launch('UI');
    }

    update (): void {
        const { king, inputSystem, bolts } = this;
        if (!king || !inputSystem || !bolts) {
            return;
        }

        king.updateMovement();
        bolts.fire(
            inputSystem.attackHeld(),
            king.x,
            king.y,
            king.facing,
            this.time.now
        );
        bolts.update(this.time.now);
        Debug.setActiveBolts(bolts.countActive());
    }

    /** This scene's emitter keeps its listeners across a restart, so remove them. */
    private listenForDialogue (): void {
        this.events.on('dialogue-started', this.onDialogueStarted);
        this.events.on('dialogue-finished', this.onDialogueFinished);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off('dialogue-started', this.onDialogueStarted);
            this.events.off('dialogue-finished', this.onDialogueFinished);
        });
    }
}

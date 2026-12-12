import Phaser from 'phaser';
import { INTERACT_RANGE, TILE_SIZE, WORLD_ZOOM } from '../config';
import { DEFAULT_STAGE_ID, getStage } from '../data/stages';
import { Gate } from '../entities/Gate';
import { Key } from '../entities/Key';
import { King } from '../entities/King';
import type { Npc } from '../entities/Npc';
import { SoulBoltPool } from '../entities/SoulBolt';
import { Debug } from '../systems/Debug';
import { InputSystem } from '../systems/InputSystem';
import { loadStage } from '../systems/StageLoader';
import type { StageData } from '../systems/StageLoader';

// Camera follow smoothing (the portion of the distance closed each frame at
// 60 fps in Phaser 4). Presentation tuning, not a balance number.
const CAMERA_FOLLOW_LERP = 0.1;

/**
 * The playable world. Builds the current stage from its data file, moves the
 * king, fires bolts, and decides which NPC the king can talk to.
 */
export class StageScene extends Phaser.Scene {
    private stageId = DEFAULT_STAGE_ID;
    private king: King | null = null;
    private inputSystem: InputSystem | null = null;
    private bolts: SoulBoltPool | null = null;
    private key: Key | null = null;
    private npcs: Npc[] = [];
    private hintTarget: Npc | null = null;
    private dialogueOpen = false;

    /** The UI announces dialogue state on this scene's emitter (see UIScene). */
    private readonly onDialogueStarted = (): void => {
        this.dialogueOpen = true;
        if (this.inputSystem) {
            this.inputSystem.enabled = false;
        }
    };

    private readonly onDialogueFinished = (): void => {
        this.dialogueOpen = false;
        if (this.inputSystem) {
            // The press that closed the box is still held this frame.
            this.inputSystem.blockAttackUntilRelease();
            this.inputSystem.enabled = true;
        }
    };

    constructor () {
        super('Stage');
    }

    /**
     * Picks the stage to build. A caller (the title screen later, or a restart)
     * passes an id; `?debug&stage=<id>` overrides it while testing. With
     * neither, the stage stays what it was, which is the default at boot.
     */
    init (data?: { stageId?: string }): void {
        const requested = data?.stageId ?? Debug.stageFromUrl();

        if (requested) {
            this.stageId = requested;
        }
    }

    create (): void {
        const data = getStage(this.stageId);
        const stage = loadStage(this, data);

        this.physics.world.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setZoom(WORLD_ZOOM);

        this.inputSystem = new InputSystem(this);
        this.listenForDialogue();
        this.npcs = stage.npcs;

        const king = new King(this, stage.kingSpawn.x, stage.kingSpawn.y, this.inputSystem);
        this.king = king;
        this.physics.add.collider(king, stage.walls);
        this.bolts = new SoulBoltPool(this, stage.walls);

        this.createKeyAndGate(data, king);

        // roundPixels=true: startFollow defaults it to false, and rounding the
        // camera origin avoids jitter for a pixel-art world at integer zoom.
        this.cameras.main.startFollow(king, true, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP);

        this.scene.launch('UI');
    }

    update (): void {
        const { king, inputSystem, bolts, key } = this;
        if (!king || !inputSystem || !bolts) {
            return;
        }

        king.updateMovement();
        key?.update(king.x, king.y);
        this.updateInteraction();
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

    /**
     * Announces the nearest NPC in range (the UI draws the hint) and turns a
     * press into either "advance the open dialogue" or "start this one". This is
     * the only place that reads E and Space, and each press does exactly one
     * thing: a press made out of range cannot fire later.
     */
    private updateInteraction (): void {
        const king = this.king;
        const inputSystem = this.inputSystem;
        if (!king || !inputSystem) {
            return;
        }

        const target = this.findNpcInRange(king.x, king.y);
        if (target !== this.hintTarget) {
            this.hintTarget = target;
            this.events.emit('npc-hint-changed', target ? { x: target.x, y: target.y } : null);
        }

        const interact = inputSystem.interactPressed();
        const advance = inputSystem.attackPressed();

        if (this.dialogueOpen) {
            if (interact || advance) {
                this.events.emit('dialogue-advance');
            }
            return;
        }

        if (target && interact) {
            this.events.emit('dialogue-requested', target.dialogue);
        }
    }

    private findNpcInRange (x: number, y: number): Npc | null {
        let nearest: Npc | null = null;
        let nearestDistance = INTERACT_RANGE;

        for (const npc of this.npcs) {
            const distance = Phaser.Math.Distance.Between(x, y, npc.x, npc.y);
            if (distance <= nearestDistance) {
                nearest = npc;
                nearestDistance = distance;
            }
        }

        return nearest;
    }

    /**
     * Builds the stage's key and gate and wires the one rule that opens the
     * gate: `key-collected`. The listener is removed on shutdown, so a restart
     * cannot leave a dead gate listening.
     */
    private createKeyAndGate (data: StageData, king: King): void {
        if (data.key) {
            this.key = new Key(
                this,
                data.key.x * TILE_SIZE + TILE_SIZE / 2,
                data.key.y * TILE_SIZE + TILE_SIZE / 2
            );
        }

        if (!data.gate) {
            return;
        }

        const gate = new Gate(this, data.gate);
        this.physics.add.collider(king, gate, () => gate.onBlocked());

        const onKeyCollected = (): void => gate.open();
        this.events.once('key-collected', onKeyCollected);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off('key-collected', onKeyCollected);
        });
    }

    /** This scene's emitter keeps its listeners across a restart, so remove them. */
    private listenForDialogue (): void {
        this.events.on('dialogue-started', this.onDialogueStarted);
        this.events.on('dialogue-finished', this.onDialogueFinished);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off('dialogue-started', this.onDialogueStarted);
            this.events.off('dialogue-finished', this.onDialogueFinished);
            this.npcs = [];
            this.hintTarget = null;
        });
    }
}

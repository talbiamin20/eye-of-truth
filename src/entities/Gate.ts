import Phaser from 'phaser';
import { GATE_MESSAGE_MS, TILE_SIZE } from '../config';
import type { StageWall } from '../systems/StageLoader';

// Placeholder look: a dark wooden block that fades to a faint frame when open.
const GATE_FILL = 0x4a3520;
const GATE_STROKE = 0x8a6a3a;
const GATE_OPEN_ALPHA = 0.18;

/**
 * The gate that splits the stage. A static body blocks the king (and the soul
 * bolts) until the king touches it while carrying the key; StageInteractions
 * decides that and calls `open()`, which announces `gate-opened` once.
 * Touching a closed gate without the key announces `gate-locked`, at most once
 * per message.
 */
export class Gate extends Phaser.GameObjects.Rectangle {
    private opened = false;
    private lastLockedAt = Number.NEGATIVE_INFINITY;

    constructor (scene: Phaser.Scene, rect: StageWall) {
        const width = rect.w * TILE_SIZE;
        const height = rect.h * TILE_SIZE;

        super(
            scene,
            rect.x * TILE_SIZE + width / 2,
            rect.y * TILE_SIZE + height / 2,
            width,
            height,
            GATE_FILL
        );

        this.setStrokeStyle(2, GATE_STROKE);
        scene.add.existing(this);

        // Static: it blocks the king and is never moved by physics.
        scene.physics.add.existing(this, true);

        // Sorted by its bottom edge, so a king standing above it is behind it.
        this.setDepth(this.y + height / 2);
    }

    get isOpen (): boolean {
        return this.opened;
    }

    /** Opens once: the body goes away and the block fades to a frame. */
    open (): void {
        if (this.opened) {
            return;
        }

        this.opened = true;
        this.setFillStyle(GATE_FILL, GATE_OPEN_ALPHA);
        this.setStrokeStyle(1, GATE_STROKE, GATE_OPEN_ALPHA);

        const body = this.body as Phaser.Physics.Arcade.StaticBody | null;
        if (body) {
            body.enable = false;
        }

        this.scene.events.emit('gate-opened');
    }

    /**
     * Called by the collider while the king pushes on the gate. The throttle
     * keeps one push from re-showing the message on every frame.
     */
    onBlocked (): void {
        const now = this.scene.time.now;

        if (this.opened || now - this.lastLockedAt < GATE_MESSAGE_MS) {
            return;
        }

        this.lastLockedAt = now;
        this.scene.events.emit('gate-locked');
    }
}

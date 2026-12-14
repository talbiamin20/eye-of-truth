import Phaser from 'phaser';
import {
    THIEF_CATCH_RANGE,
    THIEF_FLEE_RANGE,
    THIEF_SPEED,
    THIEF_TIRED_MS,
    THIEF_TIRED_SPEED,
    TILE_SIZE
} from '../config';
import type { StageThief, StageWalls } from '../systems/StageLoader';

/** Texture and animation of Pip's run (the Hyena sheet, ASSETS.md). */
export const THIEF_TEXTURE = 'pip-run';
export const THIEF_ANIMATION = 'pip-run';
/** Sideways share of the run when a wall is in the way, so he slides along it. */
const SLIDE_SHARE = 0.9;
/** He pops up at most this far from the king, so the player sees him (world px). */
const APPEAR_MAX_DIST = 64;

/**
 * Pip the fox with the stage key. Hidden until the stage event `appearsOn`,
 * then he runs from the king inside his area and gets tired after a while.
 * A touch catches him: `thief-caught` (x, y) on the Stage scene, and the key
 * appears where he was (StageInteractions).
 */
export class Thief extends Phaser.Physics.Arcade.Sprite {
    private readonly area: Phaser.Geom.Rectangle;
    private running = false;
    private runMs = 0;
    private readonly away = new Phaser.Math.Vector2();
    private readonly kingAt = new Phaser.Math.Vector2();

    constructor (scene: Phaser.Scene, data: StageThief, walls: StageWalls) {
        super(scene, data.x * TILE_SIZE + TILE_SIZE / 2, data.y * TILE_SIZE + TILE_SIZE / 2, THIEF_TEXTURE, 0);
        const a = data.area;
        this.area = new Phaser.Geom.Rectangle(a.x * TILE_SIZE, a.y * TILE_SIZE, a.w * TILE_SIZE, a.h * TILE_SIZE);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setOrigin(0.5, 1).setBodySize(10, 6, false).setOffset(2, 7);
        scene.physics.add.collider(this, walls);
        this.disableBody(true, true);

        const appear = (): void => this.appear();
        scene.events.once(data.appearsOn, appear);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(data.appearsOn, appear));
    }

    update (delta: number, kingX: number, kingY: number): void {
        this.kingAt.set(kingX, kingY);
        if (!this.running) {
            return;
        }
        this.runMs += delta;
        const dist = Phaser.Math.Distance.Between(this.x, this.y, kingX, kingY);
        if (dist < THIEF_CATCH_RANGE) {
            this.caught();
            return;
        }

        const body = this.body as Phaser.Physics.Arcade.Body;
        if (dist > THIEF_FLEE_RANGE) {
            this.setVelocity(0, 0);
        } else {
            const speed = this.runMs > THIEF_TIRED_MS ? THIEF_TIRED_SPEED : THIEF_SPEED;
            this.away.set(this.x - kingX, this.y - kingY).normalize();
            this.slideAlongWalls(body);
            this.keepInside();
            this.away.normalize();
            this.setVelocity(this.away.x * speed, this.away.y * speed);
        }
        if (body.velocity.x !== 0) {
            this.setFlipX(body.velocity.x < 0);
        }
        this.setDepth(this.y);
    }

    private appear (): void {
        // Toward his map spot, but close enough to the king to be on screen.
        this.away.set(this.x - this.kingAt.x, this.y - this.kingAt.y);
        if (this.away.length() > APPEAR_MAX_DIST) {
            this.away.setLength(APPEAR_MAX_DIST);
        }
        this.enableBody(true, this.kingAt.x + this.away.x, this.kingAt.y + this.away.y, true, true);
        this.play(THIEF_ANIMATION);
        this.running = true;
        this.scene.events.emit('hud-message', 'ui.thief', 3200);
        this.scene.events.emit('spawn-warning', this.x, this.y);
    }

    /** Blocked on one axis: turn the run sideways so he scoots along the wall. */
    private slideAlongWalls (body: Phaser.Physics.Arcade.Body): void {
        const blocked = body.blocked;
        if ((blocked.left && this.away.x < 0) || (blocked.right && this.away.x > 0)) {
            this.away.set(0, this.away.y === 0 ? SLIDE_SHARE : Math.sign(this.away.y) * SLIDE_SHARE);
        } else if ((blocked.up && this.away.y < 0) || (blocked.down && this.away.y > 0)) {
            this.away.set(this.away.x === 0 ? SLIDE_SHARE : Math.sign(this.away.x) * SLIDE_SHARE, 0);
        }
    }

    /** Pip never leaves his area: at an edge, the run along that axis stops. */
    private keepInside (): void {
        const margin = 6;
        if ((this.x < this.area.left + margin && this.away.x < 0) || (this.x > this.area.right - margin && this.away.x > 0)) {
            this.away.x = 0;
            this.away.y = this.away.y === 0 ? 1 : this.away.y;
        }
        if ((this.y < this.area.top + margin && this.away.y < 0) || (this.y > this.area.bottom - margin && this.away.y > 0)) {
            this.away.y = 0;
            this.away.x = this.away.x === 0 ? 1 : this.away.x;
        }
    }

    private caught (): void {
        this.running = false;
        this.disableBody(true, true);
        this.scene.events.emit('thief-caught', this.x, this.y);
        this.scene.events.emit('hud-message', 'ui.thief_caught', 2400);
    }
}

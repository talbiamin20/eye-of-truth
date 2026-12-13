import Phaser from 'phaser';
import { POINT_HOLD_MS, POINT_STAND_RANGE, TILE_SIZE } from '../config';
import type { TilePoint } from '../systems/StageLoader';

// Code-drawn placeholder: a soft glow with a bright core. Presentation only.
const GLOW_COLOR = 0xffe9a8;
const CORE_COLOR = 0xfff8e0;
const GLOW_RADIUS = 10;
const CORE_RADIUS = 3;
const GLOW_ALPHA = 0.35;
const GLOW_PULSE_SCALE = 1.3;
const GLOW_PULSE_MS = 600;
const CORE_IDLE_ALPHA = 0.5;
/** How much the core grows while E is held: 1 + this at a full hold. */
const CORE_HOLD_GROWTH = 1.5;
/** Drawn on the floor: above the floor and walls, below every character. */
const FLOOR_DEPTH = 1;

/**
 * The star point of a stage. Hidden until `hero-defeated`; then the king stands
 * on it and holds E for POINT_HOLD_MS, and it emits `point-activated` once.
 * Stepping off or letting go starts the hold again.
 *
 * Events on the Stage scene: listens to `hero-defeated`, emits `point-shown`,
 * `point-hint-changed` (the point's position while the king stands on it, else
 * null; the UI draws "Hold: E" there) and `point-activated`.
 */
export class PointMarker {
    private readonly scene: Phaser.Scene;
    private readonly glow: Phaser.GameObjects.Arc;
    private readonly core: Phaser.GameObjects.Arc;
    private shown = false;
    private activated = false;
    private heldMs = 0;
    private kingOnMarker = false;

    private readonly onHeroDefeated = (): void => {
        this.show();
    };

    constructor (scene: Phaser.Scene, tile: TilePoint) {
        this.scene = scene;
        const x = tile.x * TILE_SIZE + TILE_SIZE / 2;
        const y = tile.y * TILE_SIZE + TILE_SIZE / 2;

        this.glow = scene.add.circle(x, y, GLOW_RADIUS, GLOW_COLOR, GLOW_ALPHA)
            .setDepth(FLOOR_DEPTH)
            .setVisible(false);
        this.core = scene.add.circle(x, y, CORE_RADIUS, CORE_COLOR, CORE_IDLE_ALPHA)
            .setDepth(FLOOR_DEPTH)
            .setVisible(false);

        scene.events.on('hero-defeated', this.onHeroDefeated);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('hero-defeated', this.onHeroDefeated);
        });
    }

    /** Called every frame by StageScene with the king's feet and the E key. */
    update (kingX: number, kingY: number, holdingInteract: boolean, delta: number): void {
        if (!this.shown || this.activated) {
            return;
        }

        const onMarker = Phaser.Math.Distance.Between(kingX, kingY, this.core.x, this.core.y)
            <= POINT_STAND_RANGE;
        this.setKingOnMarker(onMarker);
        this.heldMs = onMarker && holdingInteract ? this.heldMs + delta : 0;

        const progress = Math.min(this.heldMs / POINT_HOLD_MS, 1);
        this.core.setAlpha(CORE_IDLE_ALPHA + (1 - CORE_IDLE_ALPHA) * progress);
        this.core.setScale(1 + CORE_HOLD_GROWTH * progress);

        if (progress >= 1) {
            this.activated = true;
            this.setKingOnMarker(false);
            this.scene.events.emit('point-activated');
        }
    }

    /** Announces only the changes, so the UI hint is not reset every frame. */
    private setKingOnMarker (on: boolean): void {
        if (on === this.kingOnMarker) {
            return;
        }

        this.kingOnMarker = on;
        this.scene.events.emit('point-hint-changed', on ? { x: this.core.x, y: this.core.y } : null);
    }

    private show (): void {
        if (this.shown) {
            return;
        }

        this.shown = true;
        this.glow.setVisible(true);
        this.core.setVisible(true);

        // The scene's tween manager stops this tween when the stage shuts down.
        this.scene.tweens.add({
            targets: this.glow,
            scale: GLOW_PULSE_SCALE,
            duration: GLOW_PULSE_MS,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        this.scene.events.emit('point-shown');
    }
}

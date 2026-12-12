import Phaser from 'phaser';
import { KING_HEARTS, KING_INVULNERABLE_MS, KING_SPEED } from '../config';
import { Debug } from '../systems/Debug';
import type { InputSystem } from '../systems/InputSystem';

// Blink is presentation, not a balance number: four on/off cycles per hit.
const BLINK_ALPHA = 0.35;
const BLINK_CYCLES = 4;

/**
 * The player. An Arcade sprite moved by velocity from the InputSystem, so
 * wall collision is handled by the physics step and diagonals stay single
 * speed (InputSystem returns a length-1 vector).
 */
export class King extends Phaser.Physics.Arcade.Sprite {
    /**
     * Unit vector of the last movement direction (down at spawn). Read-only
     * for callers: the bolt fires along this.
     */
    readonly facing = new Phaser.Math.Vector2(0, 1);

    private readonly inputSystem: InputSystem;
    private hearts = KING_HEARTS;
    private invulnerableUntil = 0;
    private blink: Phaser.Tweens.Tween | null = null;

    constructor (scene: Phaser.Scene, x: number, y: number, input: InputSystem) {
        super(scene, x, y, 'king');
        this.inputSystem = input;

        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setCollideWorldBounds(true);

        // Debug-only; no-op in a normal load. addHotkey replaces a registration
        // with the same key, so a scene restart cannot stack old callbacks.
        Debug.addHotkey('K', 'damage', () => this.takeDamage(1));
        Debug.addHotkey('H', 'heal', () => this.restoreHearts());

        // A running HUD receives this after a Stage restart; at boot the HUD
        // draws its initial full row itself (it starts after the Stage).
        this.scene.events.emit('hearts-changed', this.hearts, KING_HEARTS);
    }

    /** Called every frame by StageScene: velocity from the current input. */
    updateMovement (): void {
        const move = this.inputSystem.getMove();

        if (move.lengthSq() > 0) {
            // Copy: getMove returns a reused vector owned by InputSystem.
            this.facing.copy(move);
        }

        this.setVelocity(move.x * KING_SPEED, move.y * KING_SPEED);
    }

    /** Removes hearts once, then ignores hits for KING_INVULNERABLE_MS. */
    takeDamage (amount: number): void {
        const now = this.scene.time.now;
        if (this.hearts <= 0 || now < this.invulnerableUntil) {
            return;
        }

        this.hearts = Math.max(0, this.hearts - amount);
        this.invulnerableUntil = now + KING_INVULNERABLE_MS;
        this.startBlink();

        this.scene.events.emit('hearts-changed', this.hearts, KING_HEARTS);
        if (this.hearts === 0) {
            this.scene.events.emit('player-died');
        }
    }

    /** Restores all hearts and cancels any invulnerability or blinking. */
    restoreHearts (): void {
        this.stopBlink();
        this.invulnerableUntil = 0;
        this.hearts = KING_HEARTS;
        this.scene.events.emit('hearts-changed', this.hearts, KING_HEARTS);
    }

    private startBlink (): void {
        this.stopBlink();
        const halfFade = KING_INVULNERABLE_MS / BLINK_CYCLES / 2;

        // repeat N gives N+1 plays; each yoyo play is one on/off cycle, so
        // four cycles fill the whole invulnerability window.
        this.blink = this.scene.tweens.add({
            targets: this,
            alpha: BLINK_ALPHA,
            duration: halfFade,
            ease: 'Linear',
            yoyo: true,
            repeat: BLINK_CYCLES - 1,
            onComplete: () => {
                this.blink = null;
                this.setAlpha(1);
            }
        });
    }

    private stopBlink (): void {
        this.blink?.stop();
        this.blink = null;
        this.setAlpha(1);
    }
}

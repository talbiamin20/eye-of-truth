import Phaser from 'phaser';
import {
    DASH_GHOSTS, DASH_MS, DASH_SPEED, KING_INVULNERABLE_MS, KING_SPEED,
    SHIELD_RECHARGE_MS, SHIELD_RECHARGE_STEP_MS
} from '../config';
import { characters, walkSheet } from '../data/characters';
import type { CharacterDef, Direction } from '../data/characters';
import { Debug } from '../systems/Debug';
import { Settings } from '../systems/Settings';
import type { InputSystem } from '../systems/InputSystem';
import type { RunStats } from '../systems/RunStats';

/** The player's entry in characters data. */
const KING_CHARACTER_ID = 'king';

// Blink is presentation, not a balance number: four on/off cycles per hit.
const BLINK_ALPHA = 0.35;
const BLINK_CYCLES = 4;
const GHOST_ALPHA = 0.55;
const GHOST_FADE_MS = 260;
const GHOST_TINT = 0x9fe8ff;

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
    private readonly character: CharacterDef;
    /** The difficulty decides the king's hearts (Settings). */
    private readonly maxHearts = Settings.mods.hearts;
    private hearts = this.maxHearts;
    private invulnerableUntil = 0;
    private blink: Phaser.Tweens.Tween | null = null;
    /** Powers of the current stage; set by the scene right after creation. */
    stats: RunStats | null = null;
    private dashUntil = 0;
    private lastDashAt = Number.NEGATIVE_INFINITY;
    private readonly ghosts: Phaser.GameObjects.Image[] = [];
    private nextGhost = 0;
    private lastGhostAt = Number.NEGATIVE_INFINITY;

    constructor (scene: Phaser.Scene, x: number, y: number, input: InputSystem) {
        const character = characters[KING_CHARACTER_ID];
        super(scene, x, y, walkSheet(character.id));

        this.inputSystem = input;
        this.character = character;

        // Feet at the position, so `depth = y` sorts against NPCs and walls.
        this.setOrigin(character.origin.x, character.origin.y);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // A small body on the feet: the full 16x16 sprite would collide with
        // things the king's head only brushes, and would feel too wide.
        this.setBodySize(character.hitbox.w, character.hitbox.h, false)
            .setOffset(character.hitbox.offsetX, character.hitbox.offsetY);
        this.setCollideWorldBounds(true);
        this.setDepth(this.y);
        for (let i = 0; i < DASH_GHOSTS; i++) {
            this.ghosts.push(scene.add.image(0, 0, walkSheet(character.id), 0)
                .setOrigin(character.origin.x, character.origin.y).setVisible(false).setTint(GHOST_TINT));
        }

        // Debug-only; no-op in a normal load. addHotkey replaces a registration
        // with the same key, so a scene restart cannot stack old callbacks.
        Debug.addHotkey('K', 'damage', () => this.takeDamage(1));
        Debug.addHotkey('H', 'heal', () => this.restoreHearts());

        // A running HUD receives this after a Stage restart; at boot the HUD
        // draws its initial full row itself (it starts after the Stage).
        this.scene.events.emit('hearts-changed', this.hearts, this.maxHearts);
    }

    /** Called every frame by StageScene: velocity from the current input. */
    updateMovement (): void {
        const move = this.inputSystem.getMove();
        const moving = move.lengthSq() > 0;
        const now = this.scene.time.now;

        if (moving) {
            // Copy: getMove returns a reused vector owned by InputSystem.
            this.facing.copy(move);
        }

        if (this.inputSystem.dashPressed()) {
            this.tryDash(now);
        }

        if (now < this.dashUntil) {
            this.setVelocity(this.facing.x * DASH_SPEED, this.facing.y * DASH_SPEED);
            this.dropGhost(now);
        } else {
            const speed = KING_SPEED * (this.stats?.speedMult ?? 1);
            this.setVelocity(move.x * speed, move.y * speed);
        }

        const direction = this.facingDirection();
        this.play(this.character.animations[`${moving ? 'walk' : 'idle'}-${direction}`].key, true);

        // 2.5D sorting: the lower feet are drawn in front.
        this.setDepth(this.y);
    }

    /** True while a dash is running (the king cannot be hit). */
    get dashing (): boolean {
        return this.scene.time.now < this.dashUntil;
    }

    /** Turns the king without moving him (the sword swings toward the mouse). */
    face (x: number, y: number): void {
        this.facing.set(x, y).normalize();
    }

    /** Alive and missing at least one heart (a heart potion is worth taking). */
    get wounded (): boolean {
        return this.hearts > 0 && this.hearts < this.maxHearts;
    }

    /** Heals up to the maximum (the Royal Snack power). */
    heal (amount: number): void {
        if (this.hearts <= 0) {
            return;
        }
        this.hearts = Math.min(this.maxHearts, this.hearts + amount);
        this.scene.events.emit('hearts-changed', this.hearts, this.maxHearts);
    }

    private tryDash (now: number): void {
        const cooldown = this.stats?.dashCooldownMs ?? Number.POSITIVE_INFINITY;
        if (now - this.lastDashAt < cooldown || this.hearts <= 0) {
            return;
        }
        this.lastDashAt = now;
        this.dashUntil = now + DASH_MS;
        // The dash itself is the dodge: no hit lands while it runs.
        this.invulnerableUntil = Math.max(this.invulnerableUntil, this.dashUntil);
        this.scene.events.emit('king-dashed', cooldown);
    }

    /** One after-image every few frames, reused round-robin. */
    private dropGhost (now: number): void {
        if (now - this.lastGhostAt < DASH_MS / DASH_GHOSTS) {
            return;
        }
        this.lastGhostAt = now;
        const ghost = this.ghosts[this.nextGhost];
        this.nextGhost = (this.nextGhost + 1) % this.ghosts.length;
        ghost.setFrame(this.frame.name).setPosition(this.x, this.y)
            .setDepth(this.y - 1).setAlpha(GHOST_ALPHA).setVisible(true);
        this.scene.tweens.add({ targets: ghost, alpha: 0, duration: GHOST_FADE_MS, onComplete: () => ghost.setVisible(false) });
    }

    /** Removes hearts once, then ignores hits for KING_INVULNERABLE_MS. */
    takeDamage (amount: number): void {
        const now = this.scene.time.now;
        if (this.hearts <= 0 || now < this.invulnerableUntil || this.shieldAbsorbs(now)) {
            return;
        }

        this.hearts = Math.max(0, this.hearts - amount);
        this.invulnerableUntil = now + KING_INVULNERABLE_MS;
        this.startBlink();
        this.scene.events.emit('king-hurt');

        this.scene.events.emit('hearts-changed', this.hearts, this.maxHearts);
        if (this.hearts === 0) {
            this.scene.events.emit('player-died');
        }
    }

    /** The Royal Shield power: a whole bubble eats the hit and breaks for a while. */
    private shieldAbsorbs (now: number): boolean {
        const stats = this.stats;
        if (!stats || stats.shield <= 0 || now < stats.shieldReadyAt) {
            return false;
        }
        const wait = Math.max(SHIELD_RECHARGE_STEP_MS, SHIELD_RECHARGE_MS - (stats.shield - 1) * SHIELD_RECHARGE_STEP_MS);
        stats.shieldReadyAt = now + wait;
        this.invulnerableUntil = now + KING_INVULNERABLE_MS / 2;
        this.scene.events.emit('shield-broke', this.x, this.y);
        return true;
    }

    /** Restores all hearts and cancels any invulnerability or blinking. */
    restoreHearts (): void {
        this.stopBlink();
        this.invulnerableUntil = 0;
        this.hearts = this.maxHearts;
        this.scene.events.emit('hearts-changed', this.hearts, this.maxHearts);
    }

    /** The facing with the larger component wins; ties fall back to vertical. */
    private facingDirection (): Direction {
        if (Math.abs(this.facing.x) > Math.abs(this.facing.y)) {
            return this.facing.x < 0 ? 'left' : 'right';
        }

        return this.facing.y < 0 ? 'up' : 'down';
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

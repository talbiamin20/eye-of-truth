import Phaser from 'phaser';
import { Settings } from '../systems/Settings';
import { HERO_CONTACT_DAMAGE, HERO_HIT_FLASH_MS } from '../config';
import { characters, walkSheet } from '../data/characters';
import type { CharacterDef, Direction } from '../data/characters';
import { getHero } from '../data/heroes';
import type { StageWalls } from '../systems/StageLoader';
import { createPattern } from './patterns';
import type { HeroPattern, PatternContext } from './patterns/HeroPattern';
import type { King } from './King';

/** Code-drawn stand-in for a hero whose sheet is not in characters data yet. */
const PLACEHOLDER_TEXTURE = 'hero';

/**
 * Collision box on the feet of the 14x16 placeholder: the same 10x8 as the
 * king, so both characters block and touch each other the same way.
 */
const PLACEHOLDER_HITBOX = { w: 10, h: 8, offsetX: 2, offsetY: 8 };

/** Below this speed (px/s, squared) the hero counts as standing still. */
const MOVING_SPEED_SQ = 1;

/** White for a moment, so a bolt that connects is visible on a flat sprite. */
const HIT_FLASH_TINT = 0xffffff;

/**
 * One hero of a stage. Its stats, art and attack pattern come from heroes data.
 * It waits disabled until `start()`, then hands every frame to its pattern.
 *
 * It talks to the rest of the game only through events on the Stage scene:
 * `hero-health-changed` and `hero-defeated`.
 */
export class Hero extends Phaser.Physics.Arcade.Sprite {
    private readonly maxHp: number;
    private readonly pattern: HeroPattern;
    private readonly king: King;
    /** The hero's sprite data, or null while it uses the placeholder. */
    private readonly character: CharacterDef | null;
    private hp: number;
    private started = false;
    private defeated = false;
    private flashTimer: Phaser.Time.TimerEvent | null = null;

    constructor (
        scene: Phaser.Scene,
        x: number,
        y: number,
        heroId: string,
        king: King,
        walls: StageWalls,
        patternContext: Omit<PatternContext, 'hpRatio'>
    ) {
        const data = getHero(heroId);
        const character = characters[data.texture] ?? null;

        // The real sheet may not be imported yet; the placeholder keeps it playable.
        super(scene, x, y, character ? walkSheet(character.id) : PLACEHOLDER_TEXTURE);

        this.maxHp = Math.max(1, Math.round(data.hp * Settings.mods.heroHp));
        this.hp = this.maxHp;
        this.pattern = createPattern(data.pattern, { ...patternContext, hpRatio: () => this.hp / this.maxHp });
        this.king = king;
        this.character = character;

        // Feet at the position, so `depth = y` sorts against the king and NPCs.
        this.setOrigin(character?.origin.x ?? 0.5, character?.origin.y ?? 1);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        const hitbox = character?.hitbox ?? PLACEHOLDER_HITBOX;
        this.setBodySize(hitbox.w, hitbox.h, false)
            .setOffset(hitbox.offsetX, hitbox.offsetY);
        this.setCollideWorldBounds(true);
        this.setDepth(this.y);

        scene.physics.add.collider(this, walls);
        scene.physics.add.overlap(this, king, () => this.onTouchKing());

        // Nothing happens before the fight starts (Task 2.5).
        this.disableBody(true, true);
    }

    get isFighting (): boolean {
        return this.started && !this.defeated;
    }

    /** Puts the hero in play. Called by the fight flow, or by `F` in debug. */
    start (): void {
        if (this.started || this.defeated) {
            return;
        }

        this.started = true;
        this.pattern.reset();
        this.enableBody(true, this.x, this.y, true, true);
        this.setVelocity(0, 0);
        this.announceHealth();
    }

    /**
     * Back to full health and out of play, so the same fight can be fought
     * again. Used when the king dies: Task 2.7 restarts the stage, and the hero
     * must be whole and waiting when the player walks back in.
     */
    reset (): void {
        this.flashTimer?.remove();
        this.flashTimer = null;
        this.clearTint();
        this.setAlpha(1);
        this.setVelocity(0, 0);

        this.hp = this.maxHp;
        this.started = false;
        this.defeated = false;
        this.pattern.reset();

        this.disableBody(true, true);
    }

    /** Called every frame by StageScene while the fight is on. */
    update (delta: number): void {
        if (!this.isFighting) {
            return;
        }

        this.pattern.update(delta, this, this.king);
        this.updateAnimation();

        // 2.5D sorting by the feet, the same rule as the king.
        this.setDepth(this.y);
    }

    /**
     * Walks the way it moves (the dash), and otherwise stands facing the king,
     * which also reads as aiming during the telegraph.
     */
    private updateAnimation (): void {
        const character = this.character;
        const body = this.body as Phaser.Physics.Arcade.Body | null;
        if (!character || !body) {
            return;
        }

        const moving = body.velocity.lengthSq() > MOVING_SPEED_SQ;
        const dx = moving ? body.velocity.x : this.king.x - this.x;
        const dy = moving ? body.velocity.y : this.king.y - this.y;
        const direction: Direction = Math.abs(dx) > Math.abs(dy)
            ? (dx < 0 ? 'left' : 'right')
            : (dy < 0 ? 'up' : 'down');

        this.play(character.animations[`${moving ? 'walk' : 'idle'}-${direction}`].key, true);
    }

    /** A bolt connected: lose hp, flash, and die at zero. */
    takeDamage (amount: number): void {
        if (!this.isFighting) {
            return;
        }

        this.hp = Math.max(0, this.hp - amount);
        this.flash();
        this.announceHealth();

        if (this.hp === 0) {
            this.defeat();
        }
    }

    /** Contact with the king costs a heart (the king's own i-frames throttle it). */
    private onTouchKing (): void {
        if (!this.isFighting) {
            return;
        }

        this.king.takeDamage(HERO_CONTACT_DAMAGE);
    }

    private defeat (): void {
        this.defeated = true;
        this.pattern.reset();
        this.setVelocity(0, 0);
        this.setAlpha(1);
        this.clearTint();
        this.flashTimer?.remove();
        this.flashTimer = null;
        this.disableBody(true, true);
        this.scene.events.emit('hero-defeated');
    }

    /** White for HERO_HIT_FLASH_MS. A tint, so the pattern still owns alpha. */
    private flash (): void {
        this.flashTimer?.remove();
        // Phaser 4: a solid flash is the FILL tint mode, not setTintFill().
        this.setTint(HIT_FLASH_TINT).setTintMode(Phaser.TintModes.FILL);
        this.flashTimer = this.scene.time.delayedCall(HERO_HIT_FLASH_MS, () => {
            this.flashTimer = null;
            this.clearTint();
        });
    }

    private announceHealth (): void {
        this.scene.events.emit('hero-health-changed', this.hp, this.maxHp);
    }
}

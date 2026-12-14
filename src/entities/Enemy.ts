import Phaser from 'phaser';
import { Settings } from '../systems/Settings';
import {
    BIG_BODY_SCALE,
    ENEMY_KNOCKBACK_MS,
    ENEMY_KNOCKBACK_SPEED,
    ENEMY_STUCK_MS,
    HERO_HIT_FLASH_MS,
    LUNGE_MS,
    LUNGE_RANGE,
    LUNGE_REST_MS,
    LUNGE_SPEED,
    LUNGE_TELEGRAPH_MS,
    TELEGRAPH_BLINK_MS
} from '../config';
import { characters, walkSheet } from '../data/characters';
import type { Direction } from '../data/characters';
import type { EnemyDef } from '../data/enemies';
import { blinkAlpha } from './patterns/HeroPattern';

type EnemyState = 'chase' | 'knock' | 'windup' | 'leap' | 'rest' | 'cast';

/** A resting lunger keeps creeping at this share of its speed. */
const REST_SPEED_SHARE = 0.3;
const WINDUP_ALPHA = 0.4;
const MOVING_SPEED_SQ = 1;
/** Below this speed while chasing, an enemy counts as stuck. */
const STUCK_SPEED_SQ = 25;
const STUCK_NEAR_DIST = 32;

/**
 * One wave enemy. Members are made once by the EnemyPool and reused: `spawn`
 * gives one a type and puts it in play, `hit` hurts it, and at zero hp it
 * leaves play and announces `enemy-killed` on the Stage scene.
 */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
    def: EnemyDef | null = null;
    private hp = 0;
    private mode: EnemyState = 'chase';
    private stateMs = 0;
    private flashMs = 0;
    private stuckMs = 0;
    private castMs = 0;
    /** The difficulty's speed factor, read at spawn. */
    private speedMult = 1;
    private readonly heading = new Phaser.Math.Vector2();

    constructor (scene: Phaser.Scene) {
        super(scene, 0, 0, walkSheet('villager4'));
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setOrigin(0.5, 1);
        this.disableBody(true, true);
    }

    get alive (): boolean {
        return this.active && this.def !== null && this.hp > 0;
    }

    /** Chasing but not moving for a while: pressed into a wall corner. */
    get stuck (): boolean {
        return this.stuckMs >= ENEMY_STUCK_MS;
    }

    spawn (def: EnemyDef, x: number, y: number): void {
        const character = characters[def.texture];
        this.def = def;
        this.hp = Math.max(1, Math.round(def.hp * Settings.mods.enemyHp));
        this.speedMult = Settings.mods.enemySpeed;
        this.mode = 'chase';
        this.stateMs = 0;
        this.flashMs = 0;
        this.stuckMs = 0;

        this.enableBody(true, x, y, true, true);
        this.setTexture(walkSheet(def.texture)).setScale(def.scale).setAlpha(1);
        this.restoreTint();
        // A big enemy's body grows less than its picture, so it still fits a
        // two-tile corridor. Sizes are in frame pixels; the scale applies after.
        const box = character.hitbox;
        const shrink = Math.min(def.scale, BIG_BODY_SCALE) / def.scale;
        const w = box.w * shrink;
        const h = box.h * shrink;
        this.setBodySize(w, h, false).setOffset(box.offsetX + (box.w - w) / 2, box.offsetY + box.h - h);
        this.setDepth(this.y);
    }

    /**
     * Called every frame by the pool. `target` is the king's feet; `step` is
     * where to walk next to reach him round the walls (the pool's flow field).
     */
    tick (delta: number, targetX: number, targetY: number, stepX: number, stepY: number): void {
        if (!this.alive) {
            return;
        }

        this.stateMs += delta;
        this.updateFlash(delta);
        this.think(targetX, targetY, stepX, stepY);
        this.checkStuck(delta, targetX, targetY);
        this.animate(targetX, targetY);
        this.setDepth(this.y);
    }

    /** A bolt or an orbiting soul connected. Returns true when it died. */
    hit (damage: number, fromX: number, fromY: number): boolean {
        if (!this.alive) {
            return false;
        }

        this.hp -= damage;
        this.flashMs = HERO_HIT_FLASH_MS;
        this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);

        if (this.hp <= 0) {
            this.die();
            return true;
        }

        // Big enemies do not stagger, so the mini-boss keeps its menace.
        if (!this.def?.big) {
            this.heading.set(this.x - fromX, this.y - fromY).normalize();
            this.setVelocity(this.heading.x * ENEMY_KNOCKBACK_SPEED, this.heading.y * ENEMY_KNOCKBACK_SPEED);
            this.enter('knock');
        }
        return false;
    }

    /** Free to start a special attack (not mid-leap or already casting). */
    get ready (): boolean {
        return this.alive && (this.mode === 'chase' || this.mode === 'rest');
    }

    /** Stands still for `ms` while a special attack is wound up. */
    cast (ms: number): void {
        this.castMs = ms;
        this.setVelocity(0, 0);
        this.enter('cast');
    }

    /** Moved without a fight (a lost enemy brought back near the king). */
    teleport (x: number, y: number): void {
        (this.body as Phaser.Physics.Arcade.Body).reset(x, y);
        this.stuckMs = 0;
        this.enter('chase');
    }

    /** Out of play without a reward (a stage reset). */
    park (): void {
        this.def = null;
        this.hp = 0;
        this.disableBody(true, true);
    }

    private die (): void {
        const def = this.def;
        this.hp = 0;
        this.disableBody(true, true);
        if (def) {
            this.scene.events.emit('enemy-killed', this.x, this.y - 6 * def.scale, def);
        }
        this.def = null;
    }

    private think (tx: number, ty: number, sx: number, sy: number): void {
        const def = this.def as EnemyDef;
        const speed = def.speed * this.speedMult;

        switch (this.mode) {
            case 'cast':
                this.setVelocity(0, 0);
                if (this.stateMs >= this.castMs) {
                    this.enter('chase');
                }
                return;
            case 'knock':
                if (this.stateMs >= ENEMY_KNOCKBACK_MS) {
                    this.enter('chase');
                }
                return;
            case 'windup':
                this.setVelocity(0, 0);
                this.setAlpha(blinkAlpha(this.stateMs, TELEGRAPH_BLINK_MS, WINDUP_ALPHA));
                if (this.stateMs >= LUNGE_TELEGRAPH_MS) {
                    this.setAlpha(1);
                    this.heading.set(tx - this.x, ty - this.y).normalize();
                    this.enter('leap');
                }
                return;
            case 'leap':
                this.setVelocity(this.heading.x * LUNGE_SPEED, this.heading.y * LUNGE_SPEED);
                if (this.stateMs >= LUNGE_MS) {
                    this.enter('rest');
                }
                return;
            case 'rest':
                this.moveToward(sx, sy, speed * REST_SPEED_SHARE);
                if (this.stateMs >= LUNGE_REST_MS) {
                    this.enter('chase');
                }
                return;
            case 'chase':
                this.moveToward(sx, sy, speed);
                if (def.behaviour === 'lunge' && Phaser.Math.Distance.Between(this.x, this.y, tx, ty) < LUNGE_RANGE * def.scale) {
                    this.enter('windup');
                }
        }
    }

    /** Crowding round the king does not count; only a still chaser far from him. */
    private checkStuck (delta: number, tx: number, ty: number): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const far = Phaser.Math.Distance.Between(this.x, this.y, tx, ty) > STUCK_NEAR_DIST;
        const blocked = far && this.mode === 'chase' && this.def?.behaviour !== 'still' && body.speed * body.speed < STUCK_SPEED_SQ;
        this.stuckMs = blocked ? this.stuckMs + delta : 0;
    }

    private moveToward (tx: number, ty: number, speed: number): void {
        this.heading.set(tx - this.x, ty - this.y);
        if (this.heading.lengthSq() < 1) {
            this.setVelocity(0, 0);
            return;
        }
        this.heading.normalize();
        this.setVelocity(this.heading.x * speed, this.heading.y * speed);
    }

    private animate (tx: number, ty: number): void {
        const def = this.def as EnemyDef;
        const body = this.body as Phaser.Physics.Arcade.Body;
        const moving = body.velocity.lengthSq() > MOVING_SPEED_SQ;
        const dx = moving ? body.velocity.x : tx - this.x;
        const dy = moving ? body.velocity.y : ty - this.y;
        const direction: Direction = Math.abs(dx) > Math.abs(dy)
            ? (dx < 0 ? 'left' : 'right')
            : (dy < 0 ? 'up' : 'down');
        const animations = characters[def.texture].animations;
        this.play(animations[`${moving ? 'walk' : 'idle'}-${direction}`].key, true);
    }

    private updateFlash (delta: number): void {
        if (this.flashMs <= 0) {
            return;
        }
        this.flashMs -= delta;
        if (this.flashMs <= 0) {
            this.restoreTint();
        }
    }

    private restoreTint (): void {
        this.clearTint();
        if (this.def && this.def.tint !== 0xffffff) {
            this.setTint(this.def.tint);
        }
    }

    private enter (state: EnemyState): void {
        this.mode = state;
        this.stateMs = 0;
    }
}

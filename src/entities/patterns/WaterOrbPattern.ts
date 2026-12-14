import Phaser from 'phaser';
import {
    ORB_FAN_COUNT,
    ORB_FAN_EVERY,
    ORB_FAN_SPREAD_DEG,
    ORB_INTERVAL_MS,
    ORB_LIFETIME_MS,
    ORB_ORBIT_DISTANCE,
    ORB_ORBIT_SPEED,
    ORB_SPEED,
    ORB_TELEGRAPH_MS,
    TELEGRAPH_BLINK_MS
} from '../../config';
import { blinkAlpha } from './HeroPattern';
import type { HeroPattern, PatternContext, PatternHero, PatternTarget } from './HeroPattern';

type OrbState = 'circle' | 'telegraph';

const TELEGRAPH_ALPHA = 0.35;
/** How strongly she corrects toward the orbit distance (1/s). */
const ORBIT_PULL = 1.5;
const ORB_TEXTURE = 'enemy_orb';

/**
 * Nerith: she floats around the king at about ORB_ORBIT_DISTANCE. Every
 * ORB_INTERVAL_MS she blinks and fires one slow homing orb; every
 * ORB_FAN_EVERY-th shot is a fan of straight orbs with gaps instead. The
 * homing itself is done by the projectile pool.
 */
export class WaterOrbPattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private state: OrbState = 'circle';
    private elapsed = 0;
    private shots = 0;
    private readonly ctx: PatternContext;
    private readonly toKing = new Phaser.Math.Vector2();

    constructor (ctx: PatternContext) {
        this.ctx = ctx;
    }

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        this.elapsed += delta;
        this.orbit(hero, target);

        if (this.state === 'circle') {
            if (this.elapsed >= ORB_INTERVAL_MS * this.restScale) {
                this.state = 'telegraph';
                this.elapsed = 0;
            }
            return;
        }

        hero.setAlpha(blinkAlpha(this.elapsed, TELEGRAPH_BLINK_MS, TELEGRAPH_ALPHA));
        if (this.elapsed >= ORB_TELEGRAPH_MS) {
            hero.setAlpha(1);
            this.shoot(hero, target);
            this.state = 'circle';
            this.elapsed = 0;
        }
    }

    reset (): void {
        this.state = 'circle';
        this.elapsed = 0;
        this.shots = 0;
        this.cycles = 0;
    }

    /** Tangential drift plus a pull toward the orbit distance. */
    private orbit (hero: PatternHero, target: PatternTarget): void {
        this.toKing.set(target.x - hero.x, target.y - hero.y);
        const distance = this.toKing.length();
        if (distance === 0) {
            hero.setVelocity(0, ORB_ORBIT_SPEED);
            return;
        }
        this.toKing.scale(1 / distance);

        const radial = (distance - ORB_ORBIT_DISTANCE) * ORBIT_PULL;
        hero.setVelocity(
            this.toKing.x * radial - this.toKing.y * ORB_ORBIT_SPEED,
            this.toKing.y * radial + this.toKing.x * ORB_ORBIT_SPEED
        );
    }

    private shoot (hero: PatternHero, target: PatternTarget): void {
        this.shots += 1;
        this.cycles += 1;
        const aim = Math.atan2(target.y - hero.y, target.x - hero.x);

        if (this.shots % ORB_FAN_EVERY !== 0) {
            this.fire(hero, aim, true);
            return;
        }

        const spread = Phaser.Math.DegToRad(ORB_FAN_SPREAD_DEG);
        const step = spread / (ORB_FAN_COUNT - 1);
        for (let i = 0; i < ORB_FAN_COUNT; i++) {
            this.fire(hero, aim - spread / 2 + i * step, false);
        }
    }

    private fire (hero: PatternHero, angle: number, homing: boolean): void {
        this.ctx.projectiles.fire(
            hero.x,
            hero.y,
            Math.cos(angle) * ORB_SPEED,
            Math.sin(angle) * ORB_SPEED,
            ORB_LIFETIME_MS,
            ORB_TEXTURE,
            homing
        );
    }
}

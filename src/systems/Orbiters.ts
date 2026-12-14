import Phaser from 'phaser';
import { ORBIT_DAMAGE, ORBIT_HIT_COOLDOWN_MS, ORBIT_RADIUS, ORBIT_SPEED_DEG } from '../config';
import type { Hero } from '../entities/Hero';
import type { EnemyPool } from './EnemyPool';
import type { RunStats } from './RunStats';

/** The most orbiting souls the power can give (POWERS max). */
const MAX_ORBITERS = 4;
/** A soul hurts what is this close to it, in world pixels. */
const ORBIT_HIT_RANGE = 9;

/**
 * The Spinning Courtiers power: small souls circling the king that hurt the
 * enemies (and the hero) they pass through. Distance checks instead of physics:
 * four souls against one pool is cheap and needs no colliders.
 */
export class Orbiters {
    private readonly souls: Phaser.GameObjects.Image[] = [];
    private readonly lastHit = new WeakMap<object, number>();
    private angle = 0;

    constructor (scene: Phaser.Scene) {
        for (let i = 0; i < MAX_ORBITERS; i++) {
            this.souls.push(scene.add.image(0, 0, 'orbit_soul').setVisible(false).setBlendMode(Phaser.BlendModes.ADD));
        }
    }

    update (delta: number, x: number, y: number, now: number, stats: RunStats, enemies: EnemyPool, hero: Hero | null): void {
        const count = Math.min(stats.orbiters, MAX_ORBITERS);
        this.angle += Phaser.Math.DegToRad(ORBIT_SPEED_DEG) * (delta / 1000);
        this.souls.forEach((soul, i) => {
            const visible = i < count;
            soul.setVisible(visible);
            if (!visible) {
                return;
            }
            const a = this.angle + (i / count) * Math.PI * 2;
            soul.setPosition(x + Math.cos(a) * ORBIT_RADIUS, y - 6 + Math.sin(a) * ORBIT_RADIUS * 0.8).setDepth(soul.y + 6);
            this.hurtAround(soul, now, enemies, hero);
        });
    }

    private hurtAround (soul: Phaser.GameObjects.Image, now: number, enemies: EnemyPool, hero: Hero | null): void {
        const enemy = enemies.nearest(soul.x, soul.y + 6, ORBIT_HIT_RANGE);
        if (enemy && this.ready(enemy, now)) {
            enemy.hit(ORBIT_DAMAGE, soul.x, soul.y);
        }
        if (hero?.isFighting && this.ready(hero, now) &&
            Phaser.Math.Distance.Between(soul.x, soul.y + 6, hero.x, hero.y - 6) < ORBIT_HIT_RANGE + 4) {
            hero.takeDamage(ORBIT_DAMAGE);
        }
    }

    /** Each target is hurt at most once every ORBIT_HIT_COOLDOWN_MS. */
    private ready (target: object, now: number): boolean {
        if (now - (this.lastHit.get(target) ?? Number.NEGATIVE_INFINITY) < ORBIT_HIT_COOLDOWN_MS) {
            return false;
        }
        this.lastHit.set(target, now);
        return true;
    }
}

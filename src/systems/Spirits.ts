import Phaser from 'phaser';
import { SPIRIT_COUNT, SPIRIT_DAMAGE, SPIRIT_RANGE, SPIRIT_REST_MS, SPIRIT_SPEED } from '../config';
import { walkSheet } from '../data/characters';
import type { Enemy } from '../entities/Enemy';
import type { Hero } from '../entities/Hero';
import type { King } from '../entities/King';
import type { EnemyPool } from './EnemyPool';
import type { RunStats } from './RunStats';

/** Most spirits: two per pick, two picks. */
const MAX_SPIRITS = SPIRIT_COUNT * 2;
const SPIRIT_TINT = 0x8ff0c8;
const SPIRIT_ALPHA = 0.85;
/** Where a resting spirit floats, relative to the king's feet. */
const REST_OFFSETS = [[-14, -10], [14, -10], [-10, -22], [10, -22]];
/** A spirit this close to its target strikes it. */
const STRIKE_RANGE = 6;
/** Resting spirits glide toward their place this fast (share per 60 fps frame). */
const FOLLOW_LERP = 0.15;

type Spirit = {
    image: Phaser.GameObjects.Sprite;
    target: Enemy | Hero | null;
    restMs: number;
};

/**
 * The Loyal Spirits power: two ghosts (the soul sheet, tinted) float beside
 * the king, dart at an enemy near him, strike it, and come back.
 */
export class Spirits {
    private readonly king: King;
    private readonly enemies: EnemyPool;
    private readonly stats: RunStats;
    private readonly spirits: Spirit[] = [];

    constructor (scene: Phaser.Scene, king: King, enemies: EnemyPool, stats: RunStats) {
        this.king = king;
        this.enemies = enemies;
        this.stats = stats;
        for (let i = 0; i < MAX_SPIRITS; i++) {
            const image = scene.add.sprite(king.x, king.y, walkSheet('soul'), 0)
                .setOrigin(0.5, 1).setTint(SPIRIT_TINT).setAlpha(SPIRIT_ALPHA)
                .setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
            this.spirits.push({ image, target: null, restMs: 0 });
        }
    }

    update (delta: number, hero: Hero | null): void {
        const count = Math.min(this.stats.spirits * SPIRIT_COUNT, MAX_SPIRITS);
        this.spirits.forEach((spirit, i) => {
            const active = i < count;
            if (active && !spirit.image.visible) {
                spirit.image.setPosition(this.king.x, this.king.y).setVisible(true);
            }
            spirit.image.setVisible(active);
            if (active) {
                this.move(spirit, i, delta, hero);
            }
        });
    }

    private move (spirit: Spirit, index: number, delta: number, hero: Hero | null): void {
        const image = spirit.image;
        spirit.restMs -= delta;
        if (!spirit.target && spirit.restMs <= 0) {
            spirit.target = this.pickTarget(index, hero);
        }
        const target = spirit.target;
        if (target && !this.stillValid(target)) {
            spirit.target = null;
        }

        if (spirit.target) {
            const t = spirit.target;
            const dx = t.x - image.x;
            const dy = t.y - image.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            const step = (SPIRIT_SPEED * delta) / 1000;
            if (d <= Math.max(STRIKE_RANGE, step)) {
                this.strike(t);
                spirit.target = null;
                spirit.restMs = SPIRIT_REST_MS;
            } else {
                image.x += (dx / d) * step;
                image.y += (dy / d) * step;
                image.setFlipX(dx < 0);
            }
        } else {
            const [ox, oy] = REST_OFFSETS[index % REST_OFFSETS.length];
            const t = Math.min(1, FOLLOW_LERP * (delta / (1000 / 60)));
            image.x += (this.king.x + ox - image.x) * t;
            image.y += (this.king.y + oy - image.y) * t;
            image.setFlipX(ox > 0);
        }
        image.setDepth(image.y + 2);
    }

    /** Spirits spread out: each takes the n-th nearest enemy, or the hero. */
    private pickTarget (index: number, hero: Hero | null): Enemy | Hero | null {
        const { x, y } = this.king;
        const near: Enemy[] = [];
        this.enemies.forEachAlive((enemy) => {
            if (Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y) < SPIRIT_RANGE) {
                near.push(enemy);
            }
        });
        if (near.length > 0) {
            near.sort((a, b) => Phaser.Math.Distance.Squared(x, y, a.x, a.y) - Phaser.Math.Distance.Squared(x, y, b.x, b.y));
            return near[index % near.length];
        }
        if (hero?.isFighting && Phaser.Math.Distance.Between(x, y, hero.x, hero.y) < SPIRIT_RANGE) {
            return hero;
        }
        return null;
    }

    private stillValid (target: Enemy | Hero): boolean {
        return 'alive' in target ? target.alive : target.isFighting;
    }

    private strike (target: Enemy | Hero): void {
        if ('alive' in target) {
            target.hit(SPIRIT_DAMAGE, this.king.x, this.king.y);
        } else {
            target.takeDamage(SPIRIT_DAMAGE);
        }
    }
}

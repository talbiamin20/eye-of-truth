import Phaser from 'phaser';
import {
    SPECIAL_EVERY_MS,
    SPECIAL_FIRST_MS,
    STOMP_CAST_MS,
    STOMP_RADIUS,
    SUMMON_CAST_MS,
    SUMMON_COUNT,
    VOLLEY_CAST_MS,
    VOLLEY_COUNT,
    VOLLEY_LIFETIME_MS,
    VOLLEY_SPEED
} from '../config';
import type { EnemySpecial } from '../data/enemies';
import type { Enemy } from '../entities/Enemy';
import type { King } from '../entities/King';
import type { PatternProjectiles } from '../entities/patterns/HeroPattern';
import type { EnemyPool } from './EnemyPool';
import type { WaveDirector } from './WaveDirector';

const CAST_MS: Record<EnemySpecial, number> = { stomp: STOMP_CAST_MS, volley: VOLLEY_CAST_MS, summon: SUMMON_CAST_MS };
const COLOR: Record<EnemySpecial, number> = { stomp: 0xff4a3a, volley: 0xffa040, summon: 0xc08cff };
const SHOUT: Record<EnemySpecial, string> = { stomp: 'bark.stomp', volley: 'bark.volley', summon: 'bark.summon' };
const TELEGRAPH_DEPTH = 5;
/** Summoned helpers appear this far left and right of the mini-boss. */
const SUMMON_SPREAD = 14;

type Cast = { enemy: Enemy; kind: EnemySpecial; ms: number };
type Timer = { ms: number; turn: number };

/**
 * The mini-bosses' special attacks. Every few seconds a big enemy stops, a
 * warning shows on the floor and it shouts; then it stomps (a shockwave round
 * it), fires a ring of embers, or calls helpers. Which ones come from the
 * enemy's data, used in turn.
 */
export class EnemySpecials {
    private readonly scene: Phaser.Scene;
    private readonly enemies: EnemyPool;
    private readonly waves: WaveDirector;
    private readonly king: King;
    private readonly telegraph: Phaser.GameObjects.Graphics;
    private readonly timers = new Map<Enemy, Timer>();
    private readonly casts: Cast[] = [];
    private shots: PatternProjectiles | null = null;

    constructor (scene: Phaser.Scene, enemies: EnemyPool, waves: WaveDirector, king: King) {
        this.scene = scene;
        this.enemies = enemies;
        this.waves = waves;
        this.king = king;
        this.telegraph = scene.add.graphics().setDepth(TELEGRAPH_DEPTH);
    }

    /** The stage's enemy projectile pool is made after the adventure. */
    setShots (shots: PatternProjectiles): void {
        this.shots = shots;
    }

    update (delta: number): void {
        this.enemies.forEachAlive((enemy) => this.tickEnemy(enemy, delta));
        for (const enemy of this.timers.keys()) {
            if (!enemy.alive) {
                this.timers.delete(enemy);
            }
        }
        this.updateCasts(delta);
    }

    private tickEnemy (enemy: Enemy, delta: number): void {
        const specials = enemy.def?.specials;
        if (!specials || specials.length === 0) {
            return;
        }
        let timer = this.timers.get(enemy);
        if (!timer) {
            timer = { ms: SPECIAL_FIRST_MS, turn: 0 };
            this.timers.set(enemy, timer);
        }
        timer.ms -= delta;
        if (timer.ms > 0 || !enemy.ready) {
            return;
        }
        const kind = specials[timer.turn % specials.length];
        timer.turn += 1;
        timer.ms = SPECIAL_EVERY_MS;
        enemy.cast(CAST_MS[kind]);
        this.casts.push({ enemy, kind, ms: 0 });
        this.scene.events.emit('bark', enemy.x, enemy.y - 30, SHOUT[kind]);
    }

    private updateCasts (delta: number): void {
        const g = this.telegraph;
        g.clear();
        for (let i = this.casts.length - 1; i >= 0; i--) {
            const cast = this.casts[i];
            cast.ms += delta;
            const t = Math.min(1, cast.ms / CAST_MS[cast.kind]);
            if (!cast.enemy.alive) {
                this.casts.splice(i, 1);
                continue;
            }
            if (t >= 1) {
                this.release(cast);
                this.casts.splice(i, 1);
                continue;
            }
            this.drawWarning(g, cast, t);
        }
    }

    private drawWarning (g: Phaser.GameObjects.Graphics, cast: Cast, t: number): void {
        const { x, y } = cast.enemy;
        const color = COLOR[cast.kind];
        const blink = Math.floor(cast.ms / 90) % 2 === 0 ? 1 : 0.5;
        if (cast.kind === 'stomp') {
            g.fillStyle(color, 0.18 * blink).fillCircle(x, y - 2, STOMP_RADIUS);
            g.fillStyle(color, 0.35).fillCircle(x, y - 2, STOMP_RADIUS * t);
            g.lineStyle(1, color, blink).strokeCircle(x, y - 2, STOMP_RADIUS);
        } else {
            g.lineStyle(2, color, blink).strokeCircle(x, y - 8, 10 + 14 * t);
            g.fillStyle(color, 0.25 * t).fillCircle(x, y - 8, 10 + 14 * t);
        }
    }

    private release (cast: Cast): void {
        const { enemy, kind } = cast;
        if (kind === 'stomp') {
            if (Phaser.Math.Distance.Between(enemy.x, enemy.y, this.king.x, this.king.y) < STOMP_RADIUS) {
                this.king.takeDamage(1);
            }
            this.scene.events.emit('big-stomp', enemy.x, enemy.y);
        } else if (kind === 'volley') {
            const step = (Math.PI * 2) / VOLLEY_COUNT;
            const start = Math.random() * step;
            for (let i = 0; i < VOLLEY_COUNT; i++) {
                const a = start + i * step;
                this.shots?.fire(enemy.x, enemy.y - 8, Math.cos(a) * VOLLEY_SPEED, Math.sin(a) * VOLLEY_SPEED, VOLLEY_LIFETIME_MS, 'enemy_ember');
            }
        } else if (enemy.def?.summon) {
            for (let i = 0; i < SUMMON_COUNT; i++) {
                const side = i % 2 === 0 ? -1 : 1;
                this.waves.spawnAt(enemy.def.summon, enemy.x + side * SUMMON_SPREAD, enemy.y + 4);
            }
        }
    }
}

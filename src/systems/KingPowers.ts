import Phaser from 'phaser';
import {
    SPINNER_DAMAGE,
    SPINNER_EVERY_MS,
    SPINNER_RADIUS,
    SPINNER_SPIN_MS,
    THUNDER_DAMAGE,
    THUNDER_EVERY_MS,
    THUNDER_RANGE
} from '../config';
import type { Enemy } from '../entities/Enemy';
import type { Hero } from '../entities/Hero';
import type { King } from '../entities/King';
import type { EnemyPool } from './EnemyPool';
import type { RunStats } from './RunStats';

/** Above the characters, below the `above` map layer. */
const FX_DEPTH = 49500;
/** Most thunder strikes at once (the power's max picks). */
const MAX_STRIKES = 3;
const STRIKE_FADE_MS = 220;
const STRIKE_HEIGHT = 80;
/** Every extra Blade Whirl pick makes the wait this much shorter (multiplied). */
const SPINNER_FASTER = 0.75;
const BUBBLE_COLOR = 0x6fb6ff;

/**
 * Three phase 6 powers that act by themselves: Royal Thunder (lightning on the
 * nearest enemies), Blade Whirl (a ring of blades round the king now and then)
 * and the Royal Shield bubble (the hit it eats is handled by the King).
 * Graphics are made once and reused.
 */
export class KingPowers {
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly enemies: EnemyPool;
    private readonly stats: RunStats;
    private readonly strikes: Phaser.GameObjects.Graphics[] = [];
    private readonly blades: Phaser.GameObjects.Graphics;
    private readonly bubble: Phaser.GameObjects.Graphics;
    private readonly targets: Enemy[] = [];
    private thunderMs = 0;
    private spinnerMs = 0;

    constructor (scene: Phaser.Scene, king: King, enemies: EnemyPool, stats: RunStats) {
        this.scene = scene;
        this.king = king;
        this.enemies = enemies;
        this.stats = stats;
        for (let i = 0; i < MAX_STRIKES; i++) {
            this.strikes.push(scene.add.graphics().setDepth(FX_DEPTH).setVisible(false));
        }
        this.blades = scene.add.graphics().setDepth(FX_DEPTH).setVisible(false);
        drawBlades(this.blades);
        this.bubble = scene.add.graphics().setDepth(FX_DEPTH - 1).setVisible(false);
        this.bubble.fillStyle(BUBBLE_COLOR, 0.18).fillCircle(0, 0, 11);
        this.bubble.lineStyle(1, BUBBLE_COLOR, 0.9).strokeCircle(0, 0, 11);
    }

    update (delta: number, now: number, hero: Hero | null): void {
        const { x, y } = this.king;
        const s = this.stats;
        if (s.thunder > 0) {
            this.thunderMs += delta;
            if (this.thunderMs >= THUNDER_EVERY_MS) {
                this.thunderMs = 0;
                this.thunder(s.thunder, hero);
            }
        }
        if (s.spinner > 0) {
            this.spinnerMs += delta;
            if (this.spinnerMs >= SPINNER_EVERY_MS * SPINNER_FASTER ** (s.spinner - 1)) {
                this.spinnerMs = 0;
                this.whirl(hero);
            }
        }
        this.blades.setPosition(x, y - 6);
        const whole = s.shield > 0 && now >= s.shieldReadyAt && this.king.visible;
        this.bubble.setVisible(whole).setPosition(x, y - 7).setDepth(y + 1)
            .setAlpha(0.7 + Math.sin(now / 180) * 0.3);
    }

    /** Lightning on up to `count` enemies near the king (or the hero). */
    private thunder (count: number, hero: Hero | null): void {
        const { x, y } = this.king;
        this.targets.length = 0;
        this.enemies.forEachAlive((enemy) => {
            if (Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y) < THUNDER_RANGE) {
                this.targets.push(enemy);
            }
        });
        this.targets.sort((a, b) =>
            Phaser.Math.Distance.Squared(x, y, a.x, a.y) - Phaser.Math.Distance.Squared(x, y, b.x, b.y));
        let used = 0;
        for (const enemy of this.targets.slice(0, count)) {
            this.drawStrike(used++, enemy.x, enemy.y);
            enemy.hit(THUNDER_DAMAGE, enemy.x, enemy.y - 20);
        }
        if (used < count && hero?.isFighting && Phaser.Math.Distance.Between(x, y, hero.x, hero.y) < THUNDER_RANGE) {
            this.drawStrike(used++, hero.x, hero.y);
            hero.takeDamage(THUNDER_DAMAGE);
        }
        if (used > 0) {
            this.scene.events.emit('thunder-struck');
        }
    }

    private drawStrike (index: number, x: number, y: number): void {
        const g = this.strikes[index];
        g.clear().setPosition(x, y).setAlpha(1).setVisible(true);
        const points: Phaser.Math.Vector2[] = [];
        for (let i = 0; i <= 6; i++) {
            const jitter = i === 0 || i === 6 ? 0 : Phaser.Math.Between(-6, 6);
            points.push(new Phaser.Math.Vector2(jitter, -STRIKE_HEIGHT + (STRIKE_HEIGHT * i) / 6));
        }
        g.lineStyle(4, 0xfff27a, 0.5).strokePoints(points);
        g.lineStyle(2, 0xffffff, 1).strokePoints(points);
        g.fillStyle(0xfff27a, 0.6).fillCircle(0, 0, 7);
        this.scene.tweens.killTweensOf(g);
        this.scene.tweens.add({ targets: g, alpha: 0, duration: STRIKE_FADE_MS, onComplete: () => g.setVisible(false) });
    }

    /** One turn of blades: everything inside the ring is hit once. */
    private whirl (hero: Hero | null): void {
        const { x, y } = this.king;
        this.enemies.forEachAlive((enemy) => {
            if (Phaser.Math.Distance.Between(x, y - 6, enemy.x, enemy.y - 6) < SPINNER_RADIUS) {
                enemy.hit(SPINNER_DAMAGE, x, y);
            }
        });
        if (hero?.isFighting && Phaser.Math.Distance.Between(x, y - 6, hero.x, hero.y - 6) < SPINNER_RADIUS + 4) {
            hero.takeDamage(SPINNER_DAMAGE);
        }
        const g = this.blades;
        this.scene.tweens.killTweensOf(g);
        g.setVisible(true).setAlpha(1).setRotation(0);
        this.scene.tweens.add({
            targets: g,
            rotation: Math.PI * 2,
            alpha: { from: 1, to: 0.2 },
            duration: SPINNER_SPIN_MS,
            onComplete: () => g.setVisible(false)
        });
        this.scene.events.emit('blades-whirled');
    }
}

/** Four blades on a faint ring, drawn once round (0, 0). */
function drawBlades (g: Phaser.GameObjects.Graphics): void {
    g.lineStyle(1, 0xe0e6f0, 0.4).strokeCircle(0, 0, SPINNER_RADIUS);
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const tipX = Math.cos(a) * SPINNER_RADIUS;
        const tipY = Math.sin(a) * SPINNER_RADIUS;
        const sideX = Math.cos(a + 0.35) * (SPINNER_RADIUS - 8);
        const sideY = Math.sin(a + 0.35) * (SPINNER_RADIUS - 8);
        g.fillStyle(0xe0e6f0, 1).fillTriangle(tipX, tipY, sideX, sideY, Math.cos(a) * 8, Math.sin(a) * 8);
        g.fillStyle(0xffffff, 1).fillCircle(tipX, tipY, 1.5);
    }
}

import Phaser from 'phaser';
import { SWORD_ARC_DEG, SWORD_COOLDOWN_MS, SWORD_DAMAGE, SWORD_RANGE, SWORD_SWING_MS } from '../config';
import type { Hero } from '../entities/Hero';
import type { King } from '../entities/King';
import type { EnemyPool } from './EnemyPool';
import type { RunStats } from './RunStats';

/** The slash is drawn above the characters, below the `above` map layer. */
const SLASH_DEPTH = 49000;
const SLASH_COLOR = 0xfff4c2;
/** The swing is centred this far above the king's feet (his chest). */
const CHEST_OFFSET = 6;

/**
 * The king's sword (left mouse button, phase 6). A swing hits every enemy, and
 * the fighting hero, inside a wedge pointing at the mouse. Distance and angle
 * checks only: one swing against one pool needs no physics bodies.
 */
export class Sword {
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly enemies: EnemyPool;
    private readonly stats: RunStats;
    private readonly slash: Phaser.GameObjects.Graphics;
    private readonly dir = new Phaser.Math.Vector2();
    private readonly point = new Phaser.Math.Vector2();
    private lastSwingAt = Number.NEGATIVE_INFINITY;

    constructor (scene: Phaser.Scene, king: King, enemies: EnemyPool, stats: RunStats) {
        this.scene = scene;
        this.king = king;
        this.enemies = enemies;
        this.stats = stats;
        this.slash = scene.add.graphics().setDepth(SLASH_DEPTH).setVisible(false);
    }

    /** One swing toward the mouse, unless the last one is too recent. */
    swing (hero: Hero | null): void {
        const now = this.scene.time.now;
        if (now - this.lastSwingAt < SWORD_COOLDOWN_MS) {
            return;
        }
        this.lastSwingAt = now;

        const cx = this.king.x;
        const cy = this.king.y - CHEST_OFFSET;
        this.aimAtMouse(cx, cy);
        this.king.face(this.dir.x, this.dir.y);
        this.draw(cx, cy);

        const damage = SWORD_DAMAGE + this.stats.bonusDamage;
        const minCos = Math.cos(Phaser.Math.DegToRad(SWORD_ARC_DEG / 2));
        this.enemies.forEachAlive((enemy) => {
            if (this.inWedge(cx, cy, enemy.x, enemy.y - CHEST_OFFSET, SWORD_RANGE, minCos)) {
                enemy.hit(damage, cx, cy + CHEST_OFFSET);
            }
        });
        if (hero?.isFighting && this.inWedge(cx, cy, hero.x, hero.y - CHEST_OFFSET, SWORD_RANGE + 4, minCos)) {
            hero.takeDamage(damage);
        }
        this.scene.events.emit('sword-swung');
    }

    /** The mouse in world pixels, through the world camera (it scrolls and zooms). */
    private aimAtMouse (cx: number, cy: number): void {
        const pointer = this.scene.input.activePointer;
        this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y, this.point);
        this.dir.set(this.point.x - cx, this.point.y - cy);
        if (this.dir.lengthSq() < 1) {
            this.dir.copy(this.king.facing);
        }
        this.dir.normalize();
    }

    private inWedge (cx: number, cy: number, x: number, y: number, range: number, minCos: number): boolean {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > range) {
            return false;
        }
        // Something on top of the king is always hit.
        return d < 6 || (dx * this.dir.x + dy * this.dir.y) / d >= minCos;
    }

    /** A crescent of light that fades out. */
    private draw (cx: number, cy: number): void {
        const angle = Math.atan2(this.dir.y, this.dir.x);
        const half = Phaser.Math.DegToRad(SWORD_ARC_DEG / 2);
        const g = this.slash;
        g.clear().setPosition(cx, cy).setAlpha(1).setVisible(true);
        g.fillStyle(SLASH_COLOR, 0.35);
        g.slice(0, 0, SWORD_RANGE, angle - half, angle + half, false).fillPath();
        g.lineStyle(2, SLASH_COLOR, 1);
        g.beginPath().arc(0, 0, SWORD_RANGE - 2, angle - half, angle + half, false).strokePath();
        g.lineStyle(1, 0xffffff, 1);
        g.beginPath().arc(0, 0, SWORD_RANGE - 6, angle - half * 0.7, angle + half * 0.7, false).strokePath();
        this.scene.tweens.killTweensOf(g);
        this.scene.tweens.add({ targets: g, alpha: 0, duration: SWORD_SWING_MS, onComplete: () => g.setVisible(false) });
    }
}

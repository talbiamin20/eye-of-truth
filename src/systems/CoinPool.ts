import Phaser from 'phaser';
import {
    COIN_AUTO_PULL_MS,
    COIN_FLY_SPEED,
    COIN_PICKUP_RANGE,
    COIN_POOL_SIZE,
    COIN_SCATTER,
    LEVEL_COINS_BASE,
    LEVEL_COINS_STEP
} from '../config';
import { GameState } from './GameState';
import type { RunStats } from './RunStats';

/** A dropped coin hops out for this long before it can be pulled in. */
const HOP_MS = 260;
/** Spin: the width swings on this period. Presentation only. */
const SPIN_MS = 600;

type Coin = Phaser.GameObjects.Image & { hopMs: number; restMs: number; vx: number; vy: number; pulled: boolean };

/**
 * The coins enemies drop. They hop out, wait, and fly to the king when he is
 * within the magnet range. Collected coins count for the run total
 * (GameState) and fill this stage's level bar; a full bar announces
 * `level-up`. All coins are made once; nothing is created while playing.
 * Announces `coins-changed` (total, xp, needed, level) for the HUD.
 */
export class CoinPool {
    level = 1;
    private xp = 0;
    private readonly coins: Coin[] = [];
    private readonly scene: Phaser.Scene;

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        for (let i = 0; i < COIN_POOL_SIZE; i++) {
            const coin = scene.add.image(0, 0, 'coin') as Coin;
            coin.setActive(false).setVisible(false);
            coin.hopMs = 0;
            coin.restMs = 0;
            coin.vx = 0;
            coin.vy = 0;
            coin.pulled = false;
            this.coins.push(coin);
        }
    }

    get needed (): number {
        return LEVEL_COINS_BASE + (this.level - 1) * LEVEL_COINS_STEP;
    }

    /** The HUD starts after the Stage, so it asks once it exists. */
    announce (): void {
        this.scene.events.emit('coins-changed', GameState.coins, this.xp, this.needed, this.level);
    }

    drop (x: number, y: number, count: number): void {
        for (let i = 0; i < count; i++) {
            const coin = this.coins.find((c) => !c.active);
            if (!coin) {
                return;
            }
            const angle = Math.random() * Math.PI * 2;
            const speed = (COIN_SCATTER * 1000) / HOP_MS;
            coin.setPosition(x, y).setActive(true).setVisible(true).setDepth(y);
            coin.vx = Math.cos(angle) * speed;
            coin.vy = Math.sin(angle) * speed;
            coin.hopMs = HOP_MS;
            coin.restMs = 0;
            coin.pulled = false;
        }
    }

    update (delta: number, kingX: number, kingY: number, stats: RunStats, time: number): void {
        const step = delta / 1000;
        const spin = Math.abs(Math.cos((time / SPIN_MS) * Math.PI));
        for (const coin of this.coins) {
            if (!coin.active) {
                continue;
            }
            coin.scaleX = 0.3 + 0.7 * spin;
            if (coin.hopMs > 0) {
                coin.hopMs -= delta;
                coin.x += coin.vx * step;
                coin.y += coin.vy * step;
                continue;
            }
            const dist = Phaser.Math.Distance.Between(coin.x, coin.y, kingX, kingY - 6);
            coin.restMs += delta;
            coin.pulled ||= dist < stats.magnetRange || coin.restMs > COIN_AUTO_PULL_MS;
            if (!coin.pulled) {
                continue;
            }
            if (dist < COIN_PICKUP_RANGE) {
                this.collect(coin);
                continue;
            }
            const move = Math.min(dist, COIN_FLY_SPEED * step);
            coin.x += ((kingX - coin.x) / dist) * move;
            coin.y += ((kingY - 6 - coin.y) / dist) * move;
            coin.setDepth(coin.y);
        }
    }

    /** Every coin on the floor flies home (the encounter is over). */
    pullAll (): void {
        this.coins.forEach((coin) => { coin.pulled = coin.active; });
    }

    private collect (coin: Coin): void {
        coin.setActive(false).setVisible(false);
        GameState.coins += 1;
        this.xp += 1;
        this.scene.events.emit('coin-collected');
        if (this.xp >= this.needed) {
            this.xp -= this.needed;
            this.level += 1;
            this.scene.events.emit('level-up', this.level);
        }
        this.announce();
    }
}

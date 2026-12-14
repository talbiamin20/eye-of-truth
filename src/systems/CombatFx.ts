import Phaser from 'phaser';
import {
    BARK_CHANCE,
    BARK_GAP_MS,
    COMBO_MIN_SHOWN,
    COMBO_WINDOW_MS,
    SHAKE_BIG_INTENSITY,
    SHAKE_BIG_MS,
    SHAKE_HIT_INTENSITY,
    SHAKE_HIT_MS
} from '../config';
import type { EnemyDef } from '../data/enemies';

/** Particles sit above the characters but below the `above` map layer. */
const FX_DEPTH = 50000;

/**
 * The feel of a fight, all from Stage events: a puff where an enemy is about to
 * appear, a burst when one falls, screen shake when the king is hurt or a big
 * enemy drops, the combo count (`combo` for the HUD) and the enemies' shouts
 * (`bark` for the HUD, throttled). Particles are two emitters made once.
 */
export class CombatFx {
    private readonly scene: Phaser.Scene;
    private readonly burst: Phaser.GameObjects.Particles.ParticleEmitter;
    private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
    private combo = 0;
    private lastKillAt = Number.NEGATIVE_INFINITY;
    private lastBarkAt = Number.NEGATIVE_INFINITY;

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        this.burst = scene.add.particles(0, 0, 'spark', {
            emitting: false,
            speed: { min: 30, max: 90 },
            lifespan: { min: 250, max: 500 },
            scale: { start: 1, end: 0 },
            tint: [0xffe08a, 0xffffff, 0x9fe8ff],
            blendMode: Phaser.BlendModes.ADD
        }).setDepth(FX_DEPTH);
        this.dust = scene.add.particles(0, 0, 'spark', {
            emitting: false,
            speed: { min: 8, max: 25 },
            lifespan: { min: 300, max: 450 },
            scale: { start: 1.2, end: 0 },
            tint: 0xc9b38f,
            alpha: { start: 0.8, end: 0 }
        }).setDepth(FX_DEPTH);

        const on = (event: string, handler: (...args: never[]) => void): void => {
            scene.events.on(event, handler);
            scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(event, handler));
        };
        on('enemy-killed', (x: number, y: number, def: EnemyDef) => this.onKill(x, y, def));
        on('spawn-warning', (x: number, y: number) => this.dust.explode(6, x, y));
        on('enemy-spawned', (x: number, y: number, def: EnemyDef) => this.maybeBark(x, y, def));
        on('king-hurt', () => scene.cameras.main.shake(SHAKE_HIT_MS, SHAKE_HIT_INTENSITY));
        on('hero-defeated', () => scene.cameras.main.shake(SHAKE_BIG_MS, SHAKE_BIG_INTENSITY));
        on('hero-enraged', (x: number, y: number) => {
            this.burst.explode(30, x, y - 10);
            scene.cameras.main.shake(SHAKE_BIG_MS, SHAKE_BIG_INTENSITY);
        });
        on('big-stomp', (x: number, y: number) => {
            this.dust.explode(24, x, y);
            scene.cameras.main.shake(SHAKE_HIT_MS, SHAKE_HIT_INTENSITY);
        });
    }

    /** A small spark where a bolt hits something that does not die. */
    spark (x: number, y: number): void {
        this.burst.explode(3, x, y);
    }

    private onKill (x: number, y: number, def: EnemyDef): void {
        this.burst.explode(def.big ? 40 : 10, x, y);
        if (def.big) {
            this.scene.cameras.main.shake(SHAKE_BIG_MS, SHAKE_BIG_INTENSITY);
        }

        const now = this.scene.time.now;
        this.combo = now - this.lastKillAt <= COMBO_WINDOW_MS ? this.combo + 1 : 1;
        this.lastKillAt = now;
        if (this.combo >= COMBO_MIN_SHOWN) {
            this.scene.events.emit('combo', this.combo);
        }
    }

    private maybeBark (x: number, y: number, def: EnemyDef): void {
        const now = this.scene.time.now;
        if (def.barks.length === 0 || now - this.lastBarkAt < BARK_GAP_MS || Math.random() > BARK_CHANCE) {
            return;
        }
        this.lastBarkAt = now;
        this.scene.events.emit('bark', x, y - 16 * def.scale, Phaser.Utils.Array.GetRandom(def.barks));
    }
}

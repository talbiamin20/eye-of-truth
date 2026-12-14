import Phaser from 'phaser';
import {
    SHOCK_REST_MS,
    SHOCK_RING_COUNT,
    SHOCK_RING_GAP_MS,
    SHOCK_RING_LIFETIME_MS,
    SHOCK_RING_PROJECTILES,
    SHOCK_RING_SPEED,
    SHOCK_TELEGRAPH_MS,
    SHOCK_TELEGRAPH_RADIUS,
    SHOCK_WALK_SPEED
} from '../../config';
import type { HeroPattern, PatternContext, PatternHero, PatternTarget } from './HeroPattern';

type ShockState = 'walk' | 'telegraph' | 'rings';

// Presentation of the warning circle on the ground.
const CIRCLE_COLOR = 0xff9a3c;
const CIRCLE_FILL_ALPHA = 0.25;
const CIRCLE_LINE_ALPHA = 0.8;

/**
 * Grum: a slow walk toward the king, a stomp warned by a growing circle on the
 * ground, then rings of embers flying outward. Every second ring is turned by
 * half a step, so the safe gaps move. `ringCount` lets Cassian stomp once.
 */
export class ShockwavePattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private state: ShockState = 'walk';
    private elapsed = 0;
    private ringsFired = 0;
    private readonly ctx: PatternContext;
    private readonly ringCount: number;
    private readonly heading = new Phaser.Math.Vector2();

    constructor (ctx: PatternContext, ringCount = SHOCK_RING_COUNT) {
        this.ctx = ctx;
        this.ringCount = ringCount;
    }

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        this.elapsed += delta;

        switch (this.state) {
            case 'walk':
                this.walkToward(hero, target);
                if (this.elapsed >= SHOCK_REST_MS * this.restScale) {
                    hero.setVelocity(0, 0);
                    this.enter('telegraph');
                }
                break;

            case 'telegraph':
                hero.setVelocity(0, 0);
                this.drawWarning(hero, Math.min(this.elapsed / SHOCK_TELEGRAPH_MS, 1));
                if (this.elapsed >= SHOCK_TELEGRAPH_MS) {
                    this.ctx.telegraph.clear();
                    this.ringsFired = 0;
                    this.enter('rings');
                }
                break;

            case 'rings':
                hero.setVelocity(0, 0);
                this.fireDue(hero);
                break;
        }
    }

    reset (): void {
        this.state = 'walk';
        this.elapsed = 0;
        this.ringsFired = 0;
        this.cycles = 0;
        this.ctx.telegraph.clear();
    }

    private walkToward (hero: PatternHero, target: PatternTarget): void {
        this.heading.set(target.x - hero.x, target.y - hero.y);
        if (this.heading.lengthSq() === 0) {
            hero.setVelocity(0, 0);
            return;
        }
        this.heading.normalize();
        hero.setVelocity(this.heading.x * SHOCK_WALK_SPEED, this.heading.y * SHOCK_WALK_SPEED);
    }

    private fireDue (hero: PatternHero): void {
        while (this.ringsFired < this.ringCount && this.elapsed >= this.ringsFired * SHOCK_RING_GAP_MS) {
            this.fireRing(hero, this.ringsFired % 2 === 1);
            this.ringsFired += 1;
        }

        if (this.ringsFired >= this.ringCount) {
            this.cycles += 1;
            this.enter('walk');
        }
    }

    private fireRing (hero: PatternHero, turned: boolean): void {
        const step = (Math.PI * 2) / SHOCK_RING_PROJECTILES;
        const start = turned ? step / 2 : 0;

        for (let i = 0; i < SHOCK_RING_PROJECTILES; i++) {
            const angle = start + i * step;
            this.ctx.projectiles.fire(
                hero.x,
                hero.y,
                Math.cos(angle) * SHOCK_RING_SPEED,
                Math.sin(angle) * SHOCK_RING_SPEED,
                SHOCK_RING_LIFETIME_MS,
                'enemy_ember'
            );
        }
    }

    private drawWarning (hero: PatternHero, progress: number): void {
        const radius = SHOCK_TELEGRAPH_RADIUS * progress;
        this.ctx.telegraph.clear()
            .fillStyle(CIRCLE_COLOR, CIRCLE_FILL_ALPHA)
            .fillCircle(hero.x, hero.y, radius)
            .lineStyle(1, CIRCLE_COLOR, CIRCLE_LINE_ALPHA)
            .strokeCircle(hero.x, hero.y, SHOCK_TELEGRAPH_RADIUS);
    }

    private enter (state: ShockState): void {
        this.state = state;
        this.elapsed = 0;
    }
}

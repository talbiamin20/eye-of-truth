import Phaser from 'phaser';
import {
    ARROW_BURST_COUNT,
    ARROW_BURST_GAP_MS,
    ARROW_KEEP_DISTANCE,
    ARROW_LIFETIME_MS,
    ARROW_MOVE_MS,
    ARROW_RETREAT_SPEED,
    ARROW_SPEED,
    ARROW_STRAFE_SPEED,
    ARROW_TELEGRAPH_MS,
    TELEGRAPH_BLINK_MS
} from '../../config';
import { blinkAlpha } from './HeroPattern';
import type { HeroPattern, PatternContext, PatternHero, PatternTarget } from './HeroPattern';

type ArrowState = 'move' | 'telegraph' | 'burst';

// Presentation of the warning.
const TELEGRAPH_ALPHA = 0.35;
const AIM_LINE_COLOR = 0xff6b6b;
const AIM_LINE_ALPHA = 0.6;
/** Arrows leave from the chest, not the feet. */
const CHEST_OFFSET_Y = 8;

/**
 * Sylwen: reposition (back away from a close king, otherwise drift sideways),
 * wind up with a blink and an aim line, then a volley of arrows, each aimed at
 * where the king is when it leaves the bow. Then again.
 */
export class AimedArrowPattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private state: ArrowState = 'move';
    private elapsed = 0;
    private fired = 0;
    /** Sideways direction of the drift; it flips every loop. */
    private strafeSign = 1;
    private readonly ctx: PatternContext;
    private readonly aim = new Phaser.Math.Vector2();

    constructor (ctx: PatternContext) {
        this.ctx = ctx;
    }

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        this.elapsed += delta;

        switch (this.state) {
            case 'move':
                this.reposition(hero, target);
                if (this.elapsed >= ARROW_MOVE_MS * this.restScale) {
                    this.enter('telegraph');
                }
                break;

            case 'telegraph':
                hero.setVelocity(0, 0);
                hero.setAlpha(blinkAlpha(this.elapsed, TELEGRAPH_BLINK_MS, TELEGRAPH_ALPHA));
                this.drawAimLine(hero, target);
                if (this.elapsed >= ARROW_TELEGRAPH_MS) {
                    this.ctx.telegraph.clear();
                    hero.setAlpha(1);
                    this.fired = 0;
                    this.enter('burst');
                }
                break;

            case 'burst':
                hero.setVelocity(0, 0);
                this.fireDue(hero, target);
                break;
        }
    }

    reset (): void {
        this.state = 'move';
        this.elapsed = 0;
        this.fired = 0;
        this.cycles = 0;
        this.ctx.telegraph.clear();
    }

    private reposition (hero: PatternHero, target: PatternTarget): void {
        this.aim.set(hero.x - target.x, hero.y - target.y);
        const distance = this.aim.length();
        if (distance === 0) {
            this.aim.set(0, -1);
        } else {
            this.aim.scale(1 / distance);
        }

        if (distance < ARROW_KEEP_DISTANCE) {
            hero.setVelocity(this.aim.x * ARROW_RETREAT_SPEED, this.aim.y * ARROW_RETREAT_SPEED);
            return;
        }

        // Perpendicular to the line to the king.
        hero.setVelocity(-this.aim.y * ARROW_STRAFE_SPEED * this.strafeSign, this.aim.x * ARROW_STRAFE_SPEED * this.strafeSign);
    }

    /** Fires every arrow whose time in the volley has come. */
    private fireDue (hero: PatternHero, target: PatternTarget): void {
        while (this.fired < ARROW_BURST_COUNT && this.elapsed >= this.fired * ARROW_BURST_GAP_MS) {
            const x = hero.x;
            const y = hero.y - CHEST_OFFSET_Y;
            this.aim.set(target.x - x, target.y - y);
            if (this.aim.lengthSq() === 0) {
                this.aim.set(0, 1);
            }
            this.aim.normalize();
            this.ctx.projectiles.fire(x, y, this.aim.x * ARROW_SPEED, this.aim.y * ARROW_SPEED, ARROW_LIFETIME_MS, 'arrow');
            this.fired += 1;
        }

        if (this.fired >= ARROW_BURST_COUNT) {
            this.cycles += 1;
            this.strafeSign = -this.strafeSign;
            this.enter('move');
        }
    }

    private drawAimLine (hero: PatternHero, target: PatternTarget): void {
        this.ctx.telegraph.clear()
            .lineStyle(1, AIM_LINE_COLOR, AIM_LINE_ALPHA)
            .lineBetween(hero.x, hero.y - CHEST_OFFSET_Y, target.x, target.y);
    }

    private enter (state: ArrowState): void {
        this.state = state;
        this.elapsed = 0;
    }
}

import Phaser from 'phaser';
import {
    CHARGE_DURATION_MS,
    CHARGE_REST_MS,
    CHARGE_SPEED,
    CHARGE_TELEGRAPH_BLINK_MS,
    CHARGE_TELEGRAPH_MS
} from '../../config';
import { blinkAlpha } from './HeroPattern';
import type { HeroPattern, PatternHero, PatternTarget } from './HeroPattern';

/** The three beats of a charge, in order. */
type ChargeState = 'rest' | 'telegraph' | 'dash';

/** How faint the hero goes while winding up, so the warning reads clearly. */
const TELEGRAPH_ALPHA = 0.35;

/**
 * Brannic's charge: stand still, wind up (blinking, so the player can step
 * aside), then dash in a straight line toward where the king stood when the
 * wind-up ended, then stand still again.
 *
 * Everything is driven by accumulated `delta`, so no timer outlives the scene
 * and a paused or restarted scene cannot leave a dash running.
 */
export class ChargePattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private state: ChargeState = 'rest';
    private elapsed = 0;
    /** The dash direction, frozen when the wind-up ends. */
    private readonly heading = new Phaser.Math.Vector2(0, 1);

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        this.elapsed += delta;

        switch (this.state) {
            case 'rest':
                this.standStill(hero);
                if (this.elapsed >= CHARGE_REST_MS * this.restScale) {
                    this.enter('telegraph');
                }
                break;

            case 'telegraph':
                this.standStill(hero);
                hero.setAlpha(this.telegraphAlpha());
                if (this.elapsed >= CHARGE_TELEGRAPH_MS) {
                    this.aimAt(hero, target);
                    this.enter('dash');
                }
                break;

            case 'dash':
                hero.setVelocity(this.heading.x * CHARGE_SPEED, this.heading.y * CHARGE_SPEED);
                if (this.elapsed >= CHARGE_DURATION_MS) {
                    // A wall can stop the dash early; the timer still ends it.
                    this.standStill(hero);
                    this.cycles += 1;
                    this.enter('rest');
                }
                break;
        }
    }

    reset (): void {
        this.state = 'rest';
        this.elapsed = 0;
        this.cycles = 0;
    }

    /** The warning flash: one on/off beat every CHARGE_TELEGRAPH_BLINK_MS. */
    private telegraphAlpha (): number {
        return blinkAlpha(this.elapsed, CHARGE_TELEGRAPH_BLINK_MS, TELEGRAPH_ALPHA);
    }

    /** Freezes the dash direction on the king's position at this moment. */
    private aimAt (hero: PatternHero, target: PatternTarget): void {
        this.heading.set(target.x - hero.x, target.y - hero.y);

        if (this.heading.lengthSq() === 0) {
            // Already on top of the king: charge straight down, not at NaN.
            this.heading.set(0, 1);
            return;
        }

        this.heading.normalize();
    }

    private standStill (hero: PatternHero): void {
        hero.setVelocity(0, 0);
        hero.setAlpha(1);
    }

    private enter (state: ChargeState): void {
        this.state = state;
        this.elapsed = 0;
    }
}

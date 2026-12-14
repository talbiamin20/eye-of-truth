import { CASSIAN_PHASE2_HP_RATIO, CASSIAN_PHASE2_REST_MULT, CASSIAN_RING_COUNT } from '../../config';
import { AimedArrowPattern } from './AimedArrowPattern';
import { ChargePattern } from './ChargePattern';
import type { HeroPattern, PatternContext, PatternHero, PatternTarget } from './HeroPattern';
import { ShockwavePattern } from './ShockwavePattern';

/**
 * Sir Cassian: the earlier patterns in a loop (a charge, a volley of arrows,
 * one shockwave ring), each run until it finishes one attack. At or below
 * CASSIAN_PHASE2_HP_RATIO of his health every rest is shortened.
 */
export class CombinedPattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private readonly ctx: PatternContext;
    private readonly steps: HeroPattern[];
    private index = 0;

    constructor (ctx: PatternContext) {
        this.ctx = ctx;
        this.steps = [
            new ChargePattern(),
            new AimedArrowPattern(ctx),
            new ShockwavePattern(ctx, CASSIAN_RING_COUNT)
        ];
    }

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        const phaseScale = this.ctx.hpRatio() <= CASSIAN_PHASE2_HP_RATIO ? CASSIAN_PHASE2_REST_MULT : 1;
        const step = this.steps[this.index];
        step.restScale = this.restScale * phaseScale;
        step.update(delta, hero, target);

        if (step.cycles > 0) {
            this.next(hero);
        }
    }

    reset (): void {
        this.index = 0;
        this.cycles = 0;
        this.steps.forEach((step) => step.reset());
    }

    private next (hero: PatternHero): void {
        hero.setVelocity(0, 0);
        hero.setAlpha(1);
        this.steps[this.index].reset();
        this.index = (this.index + 1) % this.steps.length;
        if (this.index === 0) {
            this.cycles += 1;
        }
    }
}

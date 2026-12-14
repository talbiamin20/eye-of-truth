import { BRANNIC_RAGE_HP_RATIO, BRANNIC_RAGE_REST_MULT } from '../../config';
import type { HeroPattern, PatternContext, PatternHero, PatternTarget } from './HeroPattern';

/**
 * A hero who loses his temper: one calm pattern until his health falls to
 * BRANNIC_RAGE_HP_RATIO, then a loop of angrier patterns with shorter rests.
 * The moment he snaps is announced (`hero-enraged` and a HUD line), so the
 * player sees the fight change.
 */
export class RagePattern implements HeroPattern {
    cycles = 0;
    restScale = 1;
    private readonly ctx: PatternContext;
    private readonly calm: HeroPattern;
    private readonly angry: HeroPattern[];
    private readonly messageKey: string;
    private enraged = false;
    private index = 0;

    constructor (ctx: PatternContext, messageKey: string, calm: HeroPattern, angry: HeroPattern[]) {
        this.ctx = ctx;
        this.messageKey = messageKey;
        this.calm = calm;
        this.angry = angry;
    }

    update (delta: number, hero: PatternHero, target: PatternTarget): void {
        if (!this.enraged && this.ctx.hpRatio() <= BRANNIC_RAGE_HP_RATIO) {
            this.snap(hero);
        }
        if (!this.enraged) {
            this.calm.restScale = this.restScale;
            this.calm.update(delta, hero, target);
            this.cycles = this.calm.cycles;
            return;
        }

        const step = this.angry[this.index];
        step.restScale = this.restScale * BRANNIC_RAGE_REST_MULT;
        step.update(delta, hero, target);
        if (step.cycles > 0) {
            hero.setVelocity(0, 0);
            hero.setAlpha(1);
            step.reset();
            this.index = (this.index + 1) % this.angry.length;
            this.cycles += this.index === 0 ? 1 : 0;
        }
    }

    reset (): void {
        this.enraged = false;
        this.index = 0;
        this.cycles = 0;
        this.calm.reset();
        this.angry.forEach((step) => step.reset());
    }

    private snap (hero: PatternHero): void {
        this.enraged = true;
        this.calm.reset();
        hero.setVelocity(0, 0);
        hero.setAlpha(1);
        hero.scene.events.emit('hero-enraged', hero.x, hero.y);
        hero.scene.events.emit('hud-message', this.messageKey, 2600);
    }
}

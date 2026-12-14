import { AimedArrowPattern } from './AimedArrowPattern';
import { ChargePattern } from './ChargePattern';
import { CombinedPattern } from './CombinedPattern';
import type { HeroPattern, PatternContext } from './HeroPattern';
import { RagePattern } from './RagePattern';
import { ShockwavePattern } from './ShockwavePattern';
import { WaterOrbPattern } from './WaterOrbPattern';

/**
 * Pattern id (from heroes data) to its class. A new attack pattern is one new
 * small class plus one line here; nothing else in the game changes.
 */
const PATTERNS: Record<string, (ctx: PatternContext) => HeroPattern> = {
    charge: () => new ChargePattern(),
    // Brannic: charges; at half health he gets angry and stomps between charges.
    charge_rage: (ctx) => new RagePattern(ctx, 'rage.brannic', new ChargePattern(),
        [new ChargePattern(), new ShockwavePattern(ctx, 1)]),
    aimed_arrow: (ctx) => new AimedArrowPattern(ctx),
    shockwave: (ctx) => new ShockwavePattern(ctx),
    water_orb: (ctx) => new WaterOrbPattern(ctx),
    combined: (ctx) => new CombinedPattern(ctx)
};

/** Throws on an unknown id: a typo in heroes data should be loud. */
export function createPattern (id: string, ctx: PatternContext): HeroPattern {
    const create = PATTERNS[id];

    if (!create) {
        throw new Error(`Unknown hero pattern "${id}". Known patterns: ${Object.keys(PATTERNS).join(', ')}`);
    }

    return create(ctx);
}

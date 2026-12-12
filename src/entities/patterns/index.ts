import { ChargePattern } from './ChargePattern';
import type { HeroPattern } from './HeroPattern';

/**
 * Pattern id (from heroes data) to its class. A new attack pattern is one new
 * small class plus one line here; nothing else in the game changes.
 */
const PATTERNS: Record<string, () => HeroPattern> = {
    charge: () => new ChargePattern()
};

/** Throws on an unknown id: a typo in heroes data should be loud. */
export function createPattern (id: string): HeroPattern {
    const create = PATTERNS[id];

    if (!create) {
        throw new Error(`Unknown hero pattern "${id}". Known patterns: ${Object.keys(PATTERNS).join(', ')}`);
    }

    return create();
}

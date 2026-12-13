import {
    HERO_BRANNIC_HP,
    // TEMP until heroes-patterns is merged
    HERO_CASSIAN_HP,
    HERO_GRUM_HP,
    HERO_NERITH_HP,
    HERO_SYLWEN_HP
    // END TEMP
} from '../config';
import type { DialogueLine } from '../systems/DialogueBox';

/**
 * The heroes the king fights, keyed by id. A stage names its hero in its data
 * file; everything else about him (stats, art, attack pattern, the words before
 * the fight) is here, so a new hero is a new entry and at most one new pattern.
 */
export type HeroDef = {
    id: string;
    /** I18n key of the hero's name, used by the dialogue box (docs/TEXTS.md). */
    nameKey: string;
    /**
     * Character id in characters data (ASSETS.md section 4). Until that sheet
     * is wired, the Hero entity falls back to the `hero` placeholder texture.
     */
    texture: string;
    hp: number;
    /** Pattern id, resolved in src/entities/patterns/index.ts. */
    pattern: string;
    /** The conversation before the fight, in order. Both fields are I18n keys. */
    dialogue: DialogueLine[];
};

export const HEROES: Record<string, HeroDef> = {
    brannic: {
        id: 'brannic',
        nameKey: 'name.brannic',
        texture: 'brannic',
        hp: HERO_BRANNIC_HP,
        pattern: 'charge',
        dialogue: [
            { speaker: 'name.brannic', text: 'hero1.1' },
            { speaker: 'name.king', text: 'hero1.2' }
        ]
    },

    // ---- TEMP until heroes-patterns is merged ----
    // Minimal entries so stages 2 to 5 have their hero. All use 'charge' and
    // the placeholder sprite. Replace this whole block with the real entries.
    sylwen: {
        id: 'sylwen',
        nameKey: 'name.sylwen',
        texture: 'sylwen',
        hp: HERO_SYLWEN_HP,
        pattern: 'charge',
        dialogue: [
            { speaker: 'name.sylwen', text: 'hero2.1' },
            { speaker: 'name.king', text: 'hero2.2' },
            { speaker: 'name.sylwen', text: 'hero2.3' },
            { speaker: 'name.king', text: 'hero2.4' }
        ]
    },
    grum: {
        id: 'grum',
        nameKey: 'name.grum',
        texture: 'grum',
        hp: HERO_GRUM_HP,
        pattern: 'charge',
        dialogue: [
            { speaker: 'name.grum', text: 'hero3.1' },
            { speaker: 'name.king', text: 'hero3.2' },
            { speaker: 'name.grum', text: 'hero3.3' }
        ]
    },
    nerith: {
        id: 'nerith',
        nameKey: 'name.nerith',
        texture: 'nerith',
        hp: HERO_NERITH_HP,
        pattern: 'charge',
        dialogue: [
            { speaker: 'name.nerith', text: 'hero4.1' },
            { speaker: 'name.king', text: 'hero4.2' },
            { speaker: 'name.nerith', text: 'hero4.3' },
            { speaker: 'name.king', text: 'hero4.4' }
        ]
    },
    cassian: {
        id: 'cassian',
        nameKey: 'name.cassian',
        texture: 'cassian',
        hp: HERO_CASSIAN_HP,
        pattern: 'charge',
        dialogue: [
            { speaker: 'name.cassian', text: 'hero5.1' },
            { speaker: 'name.cassian', text: 'hero5.2' },
            { speaker: 'name.king', text: 'hero5.3' },
            { speaker: 'name.cassian', text: 'hero5.4' },
            { speaker: 'name.king', text: 'hero5.5' }
        ]
    }
    // ---- END TEMP ----
};

/** Throws on an unknown id: a typo in a stage file should be loud. */
export function getHero (id: string): HeroDef {
    const hero = HEROES[id];

    if (!hero) {
        throw new Error(`Unknown hero "${id}". Known heroes: ${Object.keys(HEROES).join(', ')}`);
    }

    return hero;
}

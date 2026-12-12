import { HERO_BRANNIC_HP } from '../config';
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
    }
};

/** Throws on an unknown id: a typo in a stage file should be loud. */
export function getHero (id: string): HeroDef {
    const hero = HEROES[id];

    if (!hero) {
        throw new Error(`Unknown hero "${id}". Known heroes: ${Object.keys(HEROES).join(', ')}`);
    }

    return hero;
}

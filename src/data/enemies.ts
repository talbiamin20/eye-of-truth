import {
    BIG_LION_HP,
    BIG_LION_SPEED,
    FLAM_HP,
    FLAM_SPEED,
    LION_HP,
    LION_SPEED,
    VILLAGER_HP,
    VILLAGER_SPEED
} from '../config';

/** How an enemy moves: straight at the king, or walks then leaps at him. */
export type EnemyBehaviour = 'chase' | 'lunge';

/**
 * One kind of ordinary enemy (the angry people and animals of the kingdom).
 * A wave in the stage data names these ids. Art is a character id from
 * characters data (credited Ninja Adventure sheets); no new art.
 */
export type EnemyDef = {
    id: string;
    /** Character id in characters data. */
    texture: string;
    hp: number;
    speed: number;
    coins: number;
    /** Hearts lost on touch (the king's invulnerability throttles it). */
    damage: number;
    behaviour: EnemyBehaviour;
    /** Drawn this much larger; the body grows with it. */
    scale: number;
    /** A tint for a variant that reuses a sheet (0xffffff = none). */
    tint: number;
    /** I18n keys this enemy may shout when it appears. */
    barks: string[];
    /** A big enemy shakes the screen when it falls. */
    big?: boolean;
};

export const ENEMIES: Record<string, EnemyDef> = {
    villager: {
        id: 'villager',
        texture: 'villager4',
        hp: VILLAGER_HP,
        speed: VILLAGER_SPEED,
        coins: 1,
        damage: 1,
        behaviour: 'chase',
        scale: 1,
        tint: 0xffffff,
        barks: ['bark.1', 'bark.2', 'bark.3', 'bark.5', 'bark.6', 'bark.9', 'bark.10']
    },
    flam: {
        id: 'flam',
        texture: 'grum_minion',
        hp: FLAM_HP,
        speed: FLAM_SPEED,
        coins: 1,
        damage: 1,
        behaviour: 'chase',
        scale: 1,
        tint: 0xffffff,
        barks: ['bark.8']
    },
    lion: {
        id: 'lion',
        texture: 'lion',
        hp: LION_HP,
        speed: LION_SPEED,
        coins: 2,
        damage: 1,
        behaviour: 'lunge',
        scale: 1,
        tint: 0xffffff,
        barks: ['bark.7', 'bark.4']
    },
    big_lion: {
        id: 'big_lion',
        texture: 'lion',
        hp: BIG_LION_HP,
        speed: BIG_LION_SPEED,
        coins: 8,
        damage: 2,
        behaviour: 'lunge',
        scale: 2,
        tint: 0xffc4a0,
        barks: ['bark.7'],
        big: true
    }
};

/** Throws on an unknown id: a typo in a stage file should be loud. */
export function getEnemy (id: string): EnemyDef {
    const enemy = ENEMIES[id];
    if (!enemy) {
        throw new Error(`Unknown enemy "${id}". Known: ${Object.keys(ENEMIES).join(', ')}`);
    }
    return enemy;
}

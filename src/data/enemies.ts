import {
    BIG_ELF_HP,
    BIG_FISHER_HP,
    BIG_FLAM_HP,
    BIG_FLAM_SPEED,
    BIG_GUARD_HP,
    BIG_LION_HP,
    BIG_LION_SPEED,
    BIG_SPEED,
    DUMMY_HP,
    ELF_HP,
    ELF_SPEED,
    FISHER_HP,
    FISHER_SPEED,
    FLAM_HP,
    FLAM_SPEED,
    GUARD_HP,
    GUARD_SPEED,
    LION_HP,
    LION_SPEED,
    VILLAGER_HP,
    VILLAGER_SPEED,
    WISP_HP,
    WISP_SPEED
} from '../config';

/** How an enemy moves: straight at the king, walks then leaps, or stands (training dummy). */
export type EnemyBehaviour = 'chase' | 'lunge' | 'still';

/** A mini-boss's special attacks, used in turn (EnemySpecials). */
export type EnemySpecial = 'stomp' | 'volley' | 'summon';

/**
 * One kind of ordinary enemy (the angry people, animals and spirits of the
 * kingdom). A wave in the stage data names these ids. Art is a character id
 * from characters data (credited Ninja Adventure sheets), sometimes tinted or
 * scaled for a variant; no new art.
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
    /** A big enemy shakes the screen when it falls and does not stagger. */
    big?: boolean;
    /** Special attacks, used in turn every few seconds. */
    specials?: EnemySpecial[];
    /** Enemy id a `summon` calls. */
    summon?: string;
};

type Extra = Partial<Pick<EnemyDef, 'tint' | 'damage' | 'scale' | 'big' | 'specials' | 'summon'>>;

function enemy (
    id: string, texture: string, hp: number, speed: number, coins: number,
    behaviour: EnemyBehaviour, barks: string[], extra: Extra = {}
): EnemyDef {
    return { id, texture, hp, speed, coins, behaviour, barks, damage: 1, scale: 1, tint: 0xffffff, ...extra };
}

/** A mini-boss: twice the size, two hearts on touch, a big coin drop, special attacks. */
function big (
    id: string, texture: string, hp: number, speed: number, barks: string[], tint: number,
    specials: EnemySpecial[], summon?: string
): EnemyDef {
    return enemy(id, texture, hp, speed, 8, 'lunge', barks, { scale: 2, damage: 2, big: true, tint, specials, summon });
}

const LIST: EnemyDef[] = [
    // Stage 1: the village.
    enemy('villager', 'villager4', VILLAGER_HP, VILLAGER_SPEED, 1, 'chase',
        ['bark.1', 'bark.2', 'bark.3', 'bark.5', 'bark.6', 'bark.9', 'bark.10']),
    enemy('flam', 'grum_minion', FLAM_HP, FLAM_SPEED, 1, 'chase', ['bark.8']),
    enemy('lion', 'lion', LION_HP, LION_SPEED, 2, 'lunge', ['bark.7', 'bark.4']),
    big('big_lion', 'lion', BIG_LION_HP, BIG_LION_SPEED, ['bark.7', 'bark.16'], 0xffc4a0, ['stomp', 'summon'], 'lion'),
    // Stage 2: the wood. Fenn's sheet, tinted: his angry cousins.
    enemy('elf', 'fenn', ELF_HP, ELF_SPEED, 1, 'chase', ['bark.11', 'bark.6'], { tint: 0xb4ffb0 }),
    big('big_elf', 'fenn', BIG_ELF_HP, BIG_SPEED, ['bark.16', 'bark.11'], 0x7fd67a, ['volley', 'summon'], 'elf'),
    // Stage 3: the cave.
    enemy('wisp', 'soul', WISP_HP, WISP_SPEED, 1, 'chase', ['bark.12'], { tint: 0x9fe8ff }),
    big('big_flam', 'grum_minion', BIG_FLAM_HP, BIG_FLAM_SPEED, ['bark.16', 'bark.8'], 0xffd0a0, ['volley', 'stomp']),
    // Stage 4: the lake temple.
    enemy('fisher', 'marla', FISHER_HP, FISHER_SPEED, 1, 'chase', ['bark.13', 'bark.2'], { tint: 0xa8e6ff }),
    big('big_fisher', 'marla', BIG_FISHER_HP, BIG_SPEED, ['bark.16', 'bark.13'], 0x7fc8e8, ['stomp', 'volley']),
    // Stage 5: the castle.
    enemy('guard', 'brannic', GUARD_HP, GUARD_SPEED, 2, 'lunge', ['bark.14', 'bark.15'], { tint: 0xb8bed8 }),
    big('big_guard', 'brannic', BIG_GUARD_HP, BIG_SPEED, ['bark.16', 'bark.15'], 0x8a90b8, ['stomp', 'summon'], 'guard'),
    // Training ground (phase 6): a straw villager that stands still and never hurts.
    enemy('dummy', 'villager4', DUMMY_HP, 0, 0, 'still', [], { damage: 0, tint: 0xd8c27a })
];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(LIST.map((def) => [def.id, def]));

/** Throws on an unknown id: a typo in a stage file should be loud. */
export function getEnemy (id: string): EnemyDef {
    const def = ENEMIES[id];
    if (!def) {
        throw new Error(`Unknown enemy "${id}". Known: ${Object.keys(ENEMIES).join(', ')}`);
    }
    return def;
}

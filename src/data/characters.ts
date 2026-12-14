/**
 * Character sprite data (ASSETS.md sections 3 and 6). Scenes ask for
 * `characters[id]` and never mention a file name.
 *
 * The Ninja Adventure sheets are laid out in COLUMNS, not rows: every column is
 * one facing direction in the order down, up, left, right, and the rows are the
 * animation frames (checked in the images on 12 Dec 2026). A Phaser spritesheet
 * numbers its frames row by row, so the four frames of one direction are
 * `column, column + 4, column + 8, column + 12`.
 *
 * idle.png holds one frame per direction, in the same column order.
 */

/** A facing direction. The order of DIRECTIONS is the column order of a sheet. */
export type Direction = 'down' | 'up' | 'left' | 'right';

export const DIRECTIONS: readonly Direction[] = ['down', 'up', 'left', 'right'];

/** Walk cycle speed, from ASSETS.md section 3. Art spec, not a balance number. */
const WALK_FRAME_RATE = 8;

/** Columns in one walk sheet: one per direction. */
const WALK_SHEET_COLUMNS = DIRECTIONS.length;

export type CharacterAnimation = {
    /** Full animation key, `<id>-<name>` (ASSETS.md section 3). */
    key: string;
    /** The sheet the frames are cut from: `walkSheet(id)` or `idleSheet(id)`. */
    texture: string;
    /** Frame indexes in play order. */
    frames: number[];
    frameRate: number;
    repeat: number;
};

export type CharacterHitbox = {
    w: number;
    h: number;
    /** Body offset in texture pixels, measured from the sprite's top left. */
    offsetX: number;
    offsetY: number;
};

export type CharacterDef = {
    id: string;
    /** Folder under public/assets/characters/. */
    folder: string;
    frameWidth: number;
    frameHeight: number;
    /** File of the walk sheet in the folder; a character without one reuses idle.png. */
    walkFile: string;
    /** 0.5 / 1 puts the sprite's position at its feet, so depth can be `y`. */
    origin: { x: number; y: number };
    /**
     * The collision box, at the feet. Only used by characters the game moves
     * with physics (the king, heroes): an NPC is placed by the stage data and
     * never collides.
     */
    hitbox: CharacterHitbox;
    /** Keyed by `<walk|idle>-<direction>`, plus `idle` for a standing NPC. */
    animations: Record<string, CharacterAnimation>;
};

/** Texture key of the walk sheet: 4 frames per direction. */
export function walkSheet (id: string): string {
    return `${id}-walk`;
}

/** Texture key of the idle sheet: 1 frame per direction. */
export function idleSheet (id: string): string {
    return `${id}-idle`;
}

function walkAnimations (id: string): Record<string, CharacterAnimation> {
    return directionalAnimations(id, 'walk', walkSheet(id));
}

/** One animation per direction; a direction is a column of the sheet. */
function directionalAnimations (id: string, name: string, texture: string): Record<string, CharacterAnimation> {
    const animations: Record<string, CharacterAnimation> = {};

    DIRECTIONS.forEach((direction, column) => {
        animations[`${name}-${direction}`] = {
            key: `${id}-${name}-${direction}`,
            texture,
            frames: [column, column + WALK_SHEET_COLUMNS, column + 2 * WALK_SHEET_COLUMNS, column + 3 * WALK_SHEET_COLUMNS],
            frameRate: WALK_FRAME_RATE,
            repeat: -1
        };
    });

    return animations;
}

function idleAnimations (id: string): Record<string, CharacterAnimation> {
    const animations: Record<string, CharacterAnimation> = {};

    DIRECTIONS.forEach((direction, column) => {
        animations[`idle-${direction}`] = {
            key: `${id}-idle-${direction}`,
            texture: idleSheet(id),
            frames: [column],
            frameRate: WALK_FRAME_RATE,
            repeat: -1
        };
    });

    // A character that never turns (an NPC) stands on the down-facing frame.
    animations.idle = {
        key: `${id}-idle`,
        texture: idleSheet(id),
        frames: [0],
        frameRate: WALK_FRAME_RATE,
        repeat: -1
    };

    return animations;
}

/** Feet origin and a 10x8 body on the bottom 8 pixels of a 16x16 frame. */
const SMALL_ORIGIN = { x: 0.5, y: 1 };
const SMALL_HITBOX: CharacterHitbox = { w: 10, h: 8, offsetX: 3, offsetY: 8 };

/** A standard 16x16 Ninja Adventure character (ASSETS.md section 3). */
function standardCharacter (id: string, folder: string): CharacterDef {
    return {
        id,
        folder,
        frameWidth: 16,
        frameHeight: 16,
        walkFile: 'walk.png',
        origin: { ...SMALL_ORIGIN },
        hitbox: { ...SMALL_HITBOX },
        animations: { ...walkAnimations(id), ...idleAnimations(id) }
    };
}

/**
 * Sylwen (NinjaBlue): 32x32 frames in the same column layout. The figure fills
 * x 8..24 and y 8..24 of a frame (measured on 14 Dec 2026), so the feet are at
 * three quarters of the height.
 */
function sylwenCharacter (): CharacterDef {
    return {
        id: 'sylwen',
        folder: 'sylwen',
        frameWidth: 32,
        frameHeight: 32,
        walkFile: 'walk.png',
        origin: { x: 0.5, y: 0.75 },
        hitbox: { w: 10, h: 8, offsetX: 11, offsetY: 16 },
        animations: { ...walkAnimations('sylwen'), ...idleAnimations('sylwen') }
    };
}

/**
 * Grum (GiantFlam): one 5-frame 50x50 idle strip and no walk sheet, so every
 * direction plays the same flicker. The flame fills y 3..48 of a frame.
 */
function grumCharacter (): CharacterDef {
    const flicker = (key: string): CharacterAnimation => ({
        key: `grum-${key}`,
        texture: walkSheet('grum'),
        frames: [0, 1, 2, 3, 4],
        frameRate: WALK_FRAME_RATE,
        repeat: -1
    });
    const animations: Record<string, CharacterAnimation> = { idle: { ...flicker('idle'), texture: idleSheet('grum') } };
    DIRECTIONS.forEach((direction) => {
        animations[`walk-${direction}`] = flicker(`walk-${direction}`);
        animations[`idle-${direction}`] = flicker(`idle-${direction}`);
    });

    return {
        id: 'grum',
        folder: 'grum',
        frameWidth: 50,
        frameHeight: 50,
        walkFile: 'idle.png',
        origin: { x: 0.5, y: 0.96 },
        hitbox: { w: 24, h: 12, offsetX: 13, offsetY: 36 },
        animations
    };
}

/** Every character with a sheet in public/assets/characters/. */
export const characters: Record<string, CharacterDef> = {
    king: standardCharacter('king', 'king'),
    mira: standardCharacter('mira', 'mira'),
    brannic: standardCharacter('brannic', 'brannic'),
    oswin: standardCharacter('oswin', 'oswin'),
    fenn: standardCharacter('fenn', 'fenn'),
    dorrin: standardCharacter('dorrin', 'dorrin'),
    marla: standardCharacter('marla', 'marla'),
    nerith: standardCharacter('nerith', 'nerith'),
    cassian: standardCharacter('cassian', 'cassian'),
    soul: standardCharacter('soul', 'soul'),
    sylwen: sylwenCharacter(),
    grum: grumCharacter(),
    // Phase 5 wave enemies (src/data/enemies.ts), same Ninja Adventure layout.
    villager4: standardCharacter('villager4', 'villager4'),
    lion: standardCharacter('lion', 'lion'),
    grum_minion: standardCharacter('grum_minion', 'grum_minion')
};

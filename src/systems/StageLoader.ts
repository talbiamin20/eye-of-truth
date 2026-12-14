import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { Npc } from '../entities/Npc';
import type { StageSideRooms } from './SideRooms';

/** A point in tile coordinates. */
export type TilePoint = {
    x: number;
    y: number;
};

/** One rectangle of wall tiles, in tile coordinates. */
export type StageWall = TilePoint & {
    w: number;
    h: number;
};

/** One dialogue line; speaker and text are I18n keys. */
export type StageDialogueLine = {
    speaker: string;
    text: string;
};

/** An NPC placed by the stage data, in tile coordinates. */
export type StageNpc = TilePoint & {
    id: string;
    dialogue: StageDialogueLine[];
    /** An item this NPC hands over when the chat ends (Dorrin's `lantern`). */
    gives?: string;
};

/** A tutorial line: when a stage event happens (or `start`), show a text key. */
export type StagePrompt = {
    /** A Stage event name, or `start` for the beginning of the stage. */
    on: string;
    /** I18n key of the line. */
    text: string;
    delayMs?: number;
    durationMs?: number;
};

/** A floor-switch puzzle: where each switch is, and the order that opens the gate. */
export type StageSwitches = {
    /** Switch ids in the order the king must step on them. */
    order: string[];
    /** Every switch; a Tiled map can move it with an object `switch_<id>`. */
    positions: Array<TilePoint & { id: string }>;
};

/** One wave: these enemy ids (src/data/enemies.ts), mixed and spawned one by one. */
export type StageWave = {
    spawns: Array<{ enemy: string; count: number }>;
};

/**
 * A fight against waves. It starts when the king walks into `zone`, or when
 * the stage event `on` fires (plus `delayMs`). Enemies appear inside `area`.
 */
export type StageEncounter = {
    id: string;
    zone?: StageWall;
    on?: string;
    delayMs?: number;
    area: StageWall;
    /** I18n keys shown when it starts and when the last wave falls. */
    startText?: string;
    clearText?: string;
    /** I18n key of the wave banner instead of "Wave n / total" (phase 6 areas). */
    banner?: string;
    /** A small group on the road: no banner at all. */
    quiet?: boolean;
    waves: StageWave[];
};

/** Pip and the key: he appears on the stage event `appearsOn` and runs. */
export type StageThief = TilePoint & {
    id: string;
    appearsOn: string;
    /** Pip stays inside this rectangle. */
    area: StageWall;
};

/** The rune seal on the gate: rune positions and how long the order is. */
export type StageSeal = {
    runes: TilePoint[];
    length: number;
};

/** One tileset embedded in a Tiled map. */
export type StageTileset = {
    /** The tileset's name inside Tiled (not a file name). */
    name: string;
    /** The texture key the tileset image is loaded under. */
    texture: string;
    /** Image under public/ to load. Leave it out for a texture made in code. */
    file?: string;
};

/** A stage drawn in Tiled (docs/TILED_GUIDE.md). */
export type StageTiled = {
    /** The map JSON under public/, for example `assets/levels/stage1.json`. */
    file: string;
    tilesets: StageTileset[];
};

/** The shape of every stage data file (test rooms now, real stages in Phase 2). */
export type StageData = StageSideRooms & {
    id: string;
    mode: string;
    size: { wide: number; high: number };
    walls: StageWall[];
    spawns: { king: TilePoint };
    npcs: StageNpc[];

    // Everything below is optional, so the Phase 1 files stay valid. All of it
    // is in tile coordinates.
    /** The key the king must pick up before the gate opens. */
    key?: TilePoint;
    /** The gate, as the rectangle of the wall it fills. */
    gate?: StageWall;
    /** Walking into this rectangle starts the hero dialogue. */
    heroZone?: StageWall;
    /** The hero of this stage and where it waits. Its dialogue is in heroes data. */
    hero?: TilePoint & { id: string };
    /** The point of the star this stage activates. */
    point?: TilePoint;
    /** Tutorial lines (stage 1). */
    prompts?: StagePrompt[];
    /** Logical music name played in this stage (AudioSystem, docs/AUDIO.md). */
    music?: string;
    /** An interior lit only by the king's light (stage 3, see Darkness). */
    dark?: boolean;
    /** A switch puzzle that opens the gate instead of a key (stage 4). */
    switches?: StageSwitches;
    /** Fights against waves of ordinary enemies (phase 5, see WaveDirector). */
    encounters?: StageEncounter[];
    /** Someone runs off with the key; the key appears where he is caught. */
    thief?: StageThief;
    /** Runes that must be shot in order before the gate opens. */
    seal?: StageSeal;
    /** The training ground (phase 6): lessons run, then this stage starts. */
    training?: { next: string };
    /** Heart potions lying on the road (phase 6): one heart each. */
    heals?: TilePoint[];
    /**
     * Drawn in Tiled: the map gives the floor, walls and positions, and the
     * `walls` list above is ignored. See TiledStageLoader.
     */
    tiled?: StageTiled;
};

/**
 * What blocks the king, the heroes and the bolts: merged static bodies for a
 * stage built from data, or the colliding `walls` layer of a Tiled map.
 */
export type StageWalls = Phaser.Physics.Arcade.StaticGroup | Phaser.Tilemaps.TilemapLayer;

/** What the loader built for the scene. Positions are in world pixels. */
export type LoadedStage = {
    widthPx: number;
    heightPx: number;
    walls: StageWalls;
    kingSpawn: Phaser.Math.Vector2;
    npcs: Npc[];
    /** The stage data with the map's positions filled in (Tiled), or as given. */
    data: StageData;
};

/**
 * Builds the floor, the wall tiles, the spawn position and the NPCs from one
 * stage data object. It works for any stage file of the StageData shape.
 */
export function loadStage (scene: Phaser.Scene, data: StageData): LoadedStage {
    const widthPx = data.size.wide * TILE_SIZE;
    const heightPx = data.size.high * TILE_SIZE;

    // One TileSprite repeats the 16x16 floor texture over the whole room.
    scene.add.tileSprite(0, 0, widthPx, heightPx, 'floor').setOrigin(0, 0);

    const walls = scene.physics.add.staticGroup();
    for (const rect of data.walls) {
        for (let y = rect.y; y < rect.y + rect.h; y++) {
            for (let x = rect.x; x < rect.x + rect.w; x++) {
                scene.add.image(
                    x * TILE_SIZE + TILE_SIZE / 2,
                    y * TILE_SIZE + TILE_SIZE / 2,
                    'wall'
                );
            }
        }

        // One merged static body per wall rectangle (invisible, scaled to the
        // rectangle) instead of one body per tile: per-tile bodies have seams
        // that wedge diagonal wall-sliding in Arcade separation.
        walls.create(
            rect.x * TILE_SIZE + (rect.w * TILE_SIZE) / 2,
            rect.y * TILE_SIZE + (rect.h * TILE_SIZE) / 2,
            'wall'
        )
            .setDisplaySize(rect.w * TILE_SIZE, rect.h * TILE_SIZE)
            .refreshBody()
            .setVisible(false);
    }

    const npcs = data.npcs.map((npc) => new Npc(
        scene,
        npc.x * TILE_SIZE + TILE_SIZE / 2,
        npc.y * TILE_SIZE + TILE_SIZE / 2,
        npc
    ));

    return {
        widthPx,
        heightPx,
        walls,
        kingSpawn: new Phaser.Math.Vector2(
            data.spawns.king.x * TILE_SIZE + TILE_SIZE / 2,
            data.spawns.king.y * TILE_SIZE + TILE_SIZE / 2
        ),
        npcs,
        data
    };
}

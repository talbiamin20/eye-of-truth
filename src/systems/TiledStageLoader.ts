import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { Npc } from '../entities/Npc';
import type { LoadedStage, StageData, StageWall, TilePoint } from './StageLoader';

/** Layer names, exactly as docs/TILED_GUIDE.md section 4 tells the designer. */
const LAYER_GROUND = 'ground';
const LAYER_WALLS = 'walls';
const LAYER_DECOR = 'decor';
const LAYER_ABOVE = 'above';
const LAYER_OBJECTS = 'objects';

/** Above every character: their depth is their feet `y`, never this high. */
const ABOVE_LAYER_DEPTH = 100000;

/** Cache key of a stage's Tiled map; BootScene loads it under this key. */
export function tiledMapKey (stageId: string): string {
    return `map-${stageId}`;
}

/**
 * Builds a stage from the designer's Tiled map (docs/TILED_GUIDE.md) and
 * returns the same LoadedStage as the data loader, so the scene does not care
 * where a stage came from.
 *
 * - `ground`, `decor` draw under the characters, `above` over them.
 * - Every tile of `walls` collides (an Arcade tilemap collider), except the
 *   tiles under the `gate` rectangle: the Gate's own body blocks there, so the
 *   gate can open.
 * - The `objects` layer places the king, the key, the gate, the hero, the star
 *   point, the hero zone and the NPCs. Anything the map leaves out falls back
 *   to the stage data file, and NPC dialogue always comes from the stage data.
 */
export function loadTiledStage (scene: Phaser.Scene, data: StageData): LoadedStage {
    const map = scene.make.tilemap({ key: tiledMapKey(data.id) });
    const tilesets = addTilesets(map, data);

    createLayer(map, LAYER_GROUND, tilesets);
    const walls = createLayer(map, LAYER_WALLS, tilesets);
    createLayer(map, LAYER_DECOR, tilesets);
    createLayer(map, LAYER_ABOVE, tilesets)?.setDepth(ABOVE_LAYER_DEPTH);

    if (!walls) {
        throw new Error(`Tiled map of "${data.id}" has no "${LAYER_WALLS}" layer`);
    }

    const objects = map.getObjectLayer(LAYER_OBJECTS)?.objects ?? [];
    const resolved = resolveData(data, map, objects);

    walls.setCollisionByExclusion([-1]);
    if (resolved.gate) {
        releaseGateTiles(scene, walls, resolved.gate);
    }

    const kingObject = findObject(objects, 'king_spawn');
    const kingSpawn = kingObject
        ? new Phaser.Math.Vector2(kingObject.x ?? 0, kingObject.y ?? 0)
        : tileCenter(resolved.spawns.king);

    const npcs = resolved.npcs.map((npc) => {
        const center = tileCenter(npc);
        return new Npc(scene, center.x, center.y, npc);
    });

    return {
        widthPx: map.widthInPixels,
        heightPx: map.heightInPixels,
        walls,
        kingSpawn,
        npcs,
        data: resolved
    };
}

/**
 * The wall tiles the designer drew under the gate: they never collide (the
 * Gate's body blocks while it is shut) and they disappear when it opens.
 */
function releaseGateTiles (scene: Phaser.Scene, walls: Phaser.Tilemaps.TilemapLayer, gate: StageWall): void {
    const { x, y, w, h } = gate;
    walls.forEachTile((tile) => tile.setCollision(false, false, false, false), undefined, x, y, w, h);

    const onGateOpened = (): void => {
        walls.forEachTile((tile) => tile.setVisible(false), undefined, x, y, w, h);
    };

    // The scene's emitter outlives the layer, so drop the listener on shutdown.
    scene.events.once('gate-opened', onGateOpened);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        scene.events.off('gate-opened', onGateOpened);
    });
}

/** Every tileset the stage data names; a wrong name is a loud error. */
function addTilesets (map: Phaser.Tilemaps.Tilemap, data: StageData): Phaser.Tilemaps.Tileset[] {
    return (data.tiled?.tilesets ?? []).map((entry) => {
        const tileset = map.addTilesetImage(entry.name, entry.texture);
        if (!tileset) {
            throw new Error(`Tiled map of "${data.id}" has no tileset named "${entry.name}"`);
        }
        return tileset;
    });
}

/** A missing optional layer is fine; asking for it only when it exists avoids Phaser's warning. */
function createLayer (
    map: Phaser.Tilemaps.Tilemap,
    name: string,
    tilesets: Phaser.Tilemaps.Tileset[]
): Phaser.Tilemaps.TilemapLayer | null {
    if (!map.getLayer(name)) {
        return null;
    }

    return map.createLayer(name, tilesets, 0, 0) as Phaser.Tilemaps.TilemapLayer | null;
}

/** The stage data with every position the map provides, in tile coordinates. */
function resolveData (
    data: StageData,
    map: Phaser.Tilemaps.Tilemap,
    objects: Phaser.Types.Tilemaps.TiledObject[]
): StageData {
    const point = (name: string): TilePoint | undefined => toTilePoint(findObject(objects, name));
    const rect = (name: string): StageWall | undefined => toTileRect(findObject(objects, name));
    const heroSpawn = point('hero_spawn');

    return {
        ...data,
        size: { wide: map.width, high: map.height },
        key: point('key') ?? data.key,
        gate: rect('gate') ?? data.gate,
        heroZone: rect('hero_zone') ?? data.heroZone,
        hero: data.hero && heroSpawn ? { ...data.hero, ...heroSpawn } : data.hero,
        point: point('point_marker') ?? data.point,
        switches: data.switches && {
            order: data.switches.order,
            positions: data.switches.positions.map((entry) => ({ ...entry, ...point(`switch_${entry.id}`) }))
        },
        npcs: data.npcs.map((npc) => ({ ...npc, ...point(`npc_${npc.id}`) }))
    };
}

function findObject (
    objects: Phaser.Types.Tilemaps.TiledObject[],
    name: string
): Phaser.Types.Tilemaps.TiledObject | undefined {
    return objects.find((object) => object.name === name);
}

/** A Tiled point (pixels) to the tile it stands in. */
function toTilePoint (object: Phaser.Types.Tilemaps.TiledObject | undefined): TilePoint | undefined {
    if (!object) {
        return undefined;
    }

    return {
        x: Math.floor((object.x ?? 0) / TILE_SIZE),
        y: Math.floor((object.y ?? 0) / TILE_SIZE)
    };
}

/** A Tiled rectangle (pixels) to whole tiles; it should be drawn on the tile grid. */
function toTileRect (object: Phaser.Types.Tilemaps.TiledObject | undefined): StageWall | undefined {
    if (!object) {
        return undefined;
    }

    return {
        x: Math.round((object.x ?? 0) / TILE_SIZE),
        y: Math.round((object.y ?? 0) / TILE_SIZE),
        w: Math.max(1, Math.round((object.width ?? 0) / TILE_SIZE)),
        h: Math.max(1, Math.round((object.height ?? 0) / TILE_SIZE))
    };
}

function tileCenter (tile: TilePoint): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(tile.x * TILE_SIZE + TILE_SIZE / 2, tile.y * TILE_SIZE + TILE_SIZE / 2);
}

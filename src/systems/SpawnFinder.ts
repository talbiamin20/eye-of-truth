import Phaser from 'phaser';
import { ENEMY_SPAWN_MAX_DIST, ENEMY_SPAWN_MIN_DIST, TILE_SIZE } from '../config';
import type { StageWall, StageWalls } from './StageLoader';

const NEIGHBOURS: ReadonlyArray<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * Picks where an enemy may appear: a floor tile inside the encounter area, at
 * a fair distance from the king, and reachable from the king's tile (a flood
 * fill over the walls layer). Walled-off rooms of a cave or castle are never
 * chosen, so every enemy can reach the king and every wave can end.
 */
export class SpawnFinder {
    private readonly walls: StageWalls;
    private readonly spot = new Phaser.Math.Vector2();

    constructor (walls: StageWalls) {
        this.walls = walls;
    }

    /** A spot near (`kx`, `ky`) inside `area` (tiles). Reuses one vector. */
    find (kx: number, ky: number, area: StageWall): Phaser.Math.Vector2 {
        const layer = this.walls;
        if (!(layer instanceof Phaser.Tilemaps.TilemapLayer)) {
            const angle = Math.random() * Math.PI * 2;
            return this.spot.set(kx + Math.cos(angle) * ENEMY_SPAWN_MIN_DIST, ky + Math.sin(angle) * ENEMY_SPAWN_MIN_DIST);
        }

        const reachable = this.reachableTiles(layer, Math.floor(kx / TILE_SIZE), Math.floor(ky / TILE_SIZE));
        const fair: number[] = [];
        const near: number[] = [];
        const width = layer.layer.width;
        for (const index of reachable) {
            const tx = index % width;
            const ty = Math.floor(index / width);
            if (tx < area.x || tx >= area.x + area.w || ty < area.y || ty >= area.y + area.h) {
                continue;
            }
            const d = Phaser.Math.Distance.Between(kx, ky, tx * TILE_SIZE + TILE_SIZE / 2, ty * TILE_SIZE + TILE_SIZE / 2);
            if (d >= ENEMY_SPAWN_MIN_DIST && d <= ENEMY_SPAWN_MAX_DIST) {
                fair.push(index);
            } else if (d > TILE_SIZE * 2) {
                near.push(index);
            }
        }

        const pool = fair.length > 0 ? fair : near;
        if (pool.length === 0) {
            return this.spot.set(kx, ky - TILE_SIZE * 2);
        }
        const pick = Phaser.Utils.Array.GetRandom(pool);
        return this.spot.set((pick % width) * TILE_SIZE + TILE_SIZE / 2, Math.floor(pick / width) * TILE_SIZE + TILE_SIZE - 2);
    }

    /** Flood fill over floor tiles; keeps those with room above for an enemy's body. */
    private reachableTiles (layer: Phaser.Tilemaps.TilemapLayer, startX: number, startY: number): number[] {
        const width = layer.layer.width;
        const height = layer.layer.height;
        const seen = new Uint8Array(width * height);
        const open = (x: number, y: number): boolean => x >= 0 && y >= 1 && x < width && y < height &&
            !layer.getTileAt(x, y)?.collides && !layer.getTileAt(x, y - 1)?.collides;
        const out: number[] = [];
        const queue: number[] = [];
        if (startX >= 0 && startY >= 0 && startX < width && startY < height) {
            queue.push(startY * width + startX);
            seen[startY * width + startX] = 1;
        }
        while (queue.length > 0) {
            const index = queue.pop() as number;
            out.push(index);
            const x = index % width;
            const y = Math.floor(index / width);
            for (const [dx, dy] of NEIGHBOURS) {
                const nx = x + dx;
                const ny = y + dy;
                const n = ny * width + nx;
                // The fill walks every floor tile; `open` (room for a body) is checked at the end.
                if (nx >= 0 && ny >= 0 && nx < width && ny < height && !seen[n] && !layer.getTileAt(nx, ny)?.collides) {
                    seen[n] = 1;
                    queue.push(n);
                }
            }
        }
        return out.filter((index) => open(index % width, Math.floor(index / width)));
    }
}

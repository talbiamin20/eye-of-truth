import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import type { StageWalls } from './StageLoader';

/** Rebuilt this often; the king does not cross many tiles in between. */
const REBUILD_MS = 250;
/** Closer than this many steps, enemies just run straight at the king. */
const DIRECT_STEPS = 3;
/** Steps looked ahead along the field, so the walk is smooth, not tile by tile. */
const LOOK_AHEAD = 2;
const UNSEEN = 0xffff;
const STEPS: ReadonlyArray<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/**
 * A distance map from the king's tile over the floor of a Tiled stage (a
 * breadth-first fill). Enemies walk downhill on it, so they go round walls and
 * through doors instead of pushing against a corner. One fill of a 40x24 map
 * every quarter second is cheap; nothing is allocated per frame.
 */
export class FlowField {
    private readonly layer: Phaser.Tilemaps.TilemapLayer | null;
    private readonly width: number;
    private readonly height: number;
    private readonly dist: Uint16Array;
    private readonly queue: Int32Array;
    private readonly waypoint = new Phaser.Math.Vector2();
    private rebuildMs = 0;

    constructor (walls: StageWalls) {
        this.layer = walls instanceof Phaser.Tilemaps.TilemapLayer ? walls : null;
        this.width = this.layer?.layer.width ?? 0;
        this.height = this.layer?.layer.height ?? 0;
        this.dist = new Uint16Array(this.width * this.height);
        this.queue = new Int32Array(this.width * this.height);
    }

    update (delta: number, kingX: number, kingY: number): void {
        this.rebuildMs -= delta;
        if (!this.layer || this.rebuildMs > 0) {
            return;
        }
        this.rebuildMs = REBUILD_MS;
        this.fill(Math.floor(kingX / TILE_SIZE), Math.floor((kingY - 2) / TILE_SIZE));
    }

    /** Where an enemy at (x, y) should walk next to reach the king (kx, ky). */
    next (x: number, y: number, kx: number, ky: number): Phaser.Math.Vector2 {
        let tx = Math.floor(x / TILE_SIZE);
        let ty = Math.floor((y - 2) / TILE_SIZE);
        if (!this.layer || this.at(tx, ty) <= DIRECT_STEPS) {
            return this.waypoint.set(kx, ky);
        }
        for (let step = 0; step < LOOK_AHEAD; step++) {
            let best = this.at(tx, ty);
            let bx = tx;
            let by = ty;
            for (const [dx, dy] of STEPS) {
                // A diagonal only when both sides are open, so no corner is cut.
                if (dx !== 0 && dy !== 0 && (this.at(tx + dx, ty) === UNSEEN || this.at(tx, ty + dy) === UNSEEN)) {
                    continue;
                }
                const d = this.at(tx + dx, ty + dy);
                if (d < best) {
                    best = d;
                    bx = tx + dx;
                    by = ty + dy;
                }
            }
            tx = bx;
            ty = by;
        }
        return this.waypoint.set(tx * TILE_SIZE + TILE_SIZE / 2, ty * TILE_SIZE + TILE_SIZE - 3);
    }

    private at (x: number, y: number): number {
        if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
            return UNSEEN;
        }
        return this.dist[y * this.width + x];
    }

    private fill (startX: number, startY: number): void {
        const layer = this.layer as Phaser.Tilemaps.TilemapLayer;
        this.dist.fill(UNSEEN);
        if (startX < 0 || startY < 0 || startX >= this.width || startY >= this.height) {
            return;
        }
        let head = 0;
        let tail = 0;
        const start = startY * this.width + startX;
        this.dist[start] = 0;
        this.queue[tail++] = start;
        while (head < tail) {
            const index = this.queue[head++];
            const x = index % this.width;
            const y = (index - x) / this.width;
            for (let i = 0; i < 4; i++) {
                const [dx, dy] = STEPS[i];
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= this.width || ny >= this.height) {
                    continue;
                }
                const n = ny * this.width + nx;
                if (this.dist[n] !== UNSEEN || layer.getTileAt(nx, ny)?.collides) {
                    continue;
                }
                this.dist[n] = this.dist[index] + 1;
                this.queue[tail++] = n;
            }
        }
    }
}

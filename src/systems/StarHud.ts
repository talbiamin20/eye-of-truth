import type Phaser from 'phaser';
import { MAP_VERTICES, litVertices, starLines } from '../data/kingdomMap';
import type { VertexId } from '../data/kingdomMap';

// The mini star in the top-right corner (GAME_DESIGN section 4), in screen pixels.
const SCALE = 0.45;
/** Width of the kingdom map the vertices are given in (kingdomMap). */
const MAP_WIDTH = 320;
const OUTLINE_COLOR = 0x4a4560;
const LIT_COLOR = 0xffe9a8;
const POINT_RADIUS = 4;

/**
 * A small outline of the star with the lit points and lines of this run. Drawn
 * once when the HUD starts: a point is only lit between stages.
 */
export function drawStarHud (scene: Phaser.Scene, right: number, top: number, lit: readonly string[]): void {
    const vertices = litVertices(lit);
    const g = scene.add.graphics({ x: right - MAP_WIDTH * SCALE, y: top });
    const at = (v: VertexId): { x: number; y: number } => ({
        x: MAP_VERTICES[v].x * SCALE,
        y: MAP_VERTICES[v].y * SCALE
    });

    g.lineStyle(1, OUTLINE_COLOR, 1);
    const all = new Set<VertexId>(Object.keys(MAP_VERTICES) as VertexId[]);
    for (const [from, to] of starLines(all)) {
        g.lineBetween(at(from).x, at(from).y, at(to).x, at(to).y);
    }

    g.lineStyle(2, LIT_COLOR, 1);
    for (const [from, to] of starLines(vertices)) {
        g.lineBetween(at(from).x, at(from).y, at(to).x, at(to).y);
    }

    for (const vertex of all) {
        g.fillStyle(vertices.has(vertex) ? LIT_COLOR : OUTLINE_COLOR, 1);
        g.fillCircle(at(vertex).x, at(vertex).y, POINT_RADIUS);
    }
}

/** The five vertices of the star, labelled clockwise from the top. */
export type VertexId = 'A' | 'B' | 'C' | 'D' | 'E';

/** The kingdom map is drawn at 320x180 and scaled up 4x to fill the screen. */
export const KINGDOM_MAP = { width: 320, height: 180, scale: 4 };

/** Vertex positions in map pixels (before the 4x scale). */
export const MAP_VERTICES: Record<VertexId, { x: number; y: number }> = {
    A: { x: 160, y: 26 },
    B: { x: 229, y: 76 },
    C: { x: 202, y: 156 },
    D: { x: 118, y: 156 },
    E: { x: 92, y: 76 }
};

/**
 * Activation order. Joining each point to the one before it draws the star:
 * A-C, C-E, E-B, B-D, and the fifth line D-A closes it.
 */
export const STAR_ORDER: readonly VertexId[] = ['A', 'C', 'E', 'B', 'D'];

/** Which vertex each stage lights. A stage not listed here lights none. */
export const STAGE_VERTEX: Record<string, VertexId> = {
    stage1: 'A',
    stage2: 'C',
    stage3: 'E',
    stage4: 'B',
    stage5: 'D'
};

/** The vertices lit by these stage ids. */
export function litVertices (stageIds: readonly string[]): Set<VertexId> {
    const lit = new Set<VertexId>();

    for (const stageId of stageIds) {
        const vertex = STAGE_VERTEX[stageId];
        if (vertex) {
            lit.add(vertex);
        }
    }

    return lit;
}

/**
 * The star lines to draw: two vertices that follow each other in STAR_ORDER
 * (the last one wraps to the first, D-A) and are both lit.
 */
export function starLines (lit: ReadonlySet<VertexId>): Array<[VertexId, VertexId]> {
    const lines: Array<[VertexId, VertexId]> = [];

    STAR_ORDER.forEach((from, index) => {
        const to = STAR_ORDER[(index + 1) % STAR_ORDER.length];
        if (lit.has(from) && lit.has(to)) {
            lines.push([from, to]);
        }
    });

    return lines;
}

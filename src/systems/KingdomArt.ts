import Phaser from 'phaser';
import { KINGDOM_MAP, MAP_VERTICES, STAGE_VERTEX } from '../data/kingdomMap';
import type { VertexId } from '../data/kingdomMap';
import { I18n } from './I18n';

// Code-drawn kingdom (no art files). Positions in map pixels, scaled by KINGDOM_MAP.scale.
const SEA = 0x16264a;
const SEA_LIGHT = 0x23396a;
const LAND = 0x4f7a3f;
const LAND_EDGE = 0xd9c98a;
const ROAD = 0xc9a66b;
/** The coast, clockwise, in map pixels. */
const COAST: ReadonlyArray<[number, number]> = [
    [150, 6], [196, 10], [238, 30], [262, 58], [258, 96], [270, 130], [244, 168], [196, 176], [150, 172],
    [108, 176], [70, 166], [50, 132], [56, 96], [44, 62], [70, 30], [108, 12]
];
/** The journey, place to place (the play order of the stages). */
const ROAD_ORDER: readonly string[] = ['stage1', 'stage2', 'stage3', 'stage4', 'stage5'];

const s = (value: number): number => value * KINGDOM_MAP.scale;

/** Screen position of a stage's place, or null for a stage outside the run. */
export function placePosition (stageId: string): { x: number; y: number } | null {
    const vertex = STAGE_VERTEX[stageId];
    return vertex ? { x: s(MAP_VERTICES[vertex].x), y: s(MAP_VERTICES[vertex].y) } : null;
}

/**
 * Sea, land, the road of the journey and the five places with their names and
 * a small picture each (village, wood, cave, lake temple, castle). `done`
 * places get a gold tick. Used by the map between stages and the Tab map.
 */
export function drawKingdom (scene: Phaser.Scene, done: readonly string[]): void {
    const g = scene.add.graphics();
    g.fillStyle(SEA, 1).fillRect(0, 0, s(KINGDOM_MAP.width), s(KINGDOM_MAP.height));
    for (let i = 0; i < 40; i++) {
        g.fillStyle(SEA_LIGHT, 0.6).fillRect(s((i * 37) % 320), s((i * 53) % 180), s(6), s(0.5));
    }
    const coast = COAST.map(([x, y]) => new Phaser.Math.Vector2(s(x), s(y)));
    g.fillStyle(LAND_EDGE, 1).fillPoints(coast.map((p) => new Phaser.Math.Vector2(p.x, p.y + 8)), true);
    g.fillStyle(LAND, 1).fillPoints(coast, true);
    g.lineStyle(4, LAND_EDGE, 1).strokePoints(coast, true);

    g.lineStyle(6, ROAD, 0.9);
    for (let i = 1; i < ROAD_ORDER.length; i++) {
        const a = placePosition(ROAD_ORDER[i - 1]);
        const b = placePosition(ROAD_ORDER[i]);
        if (a && b) {
            dashed(g, a.x, a.y, b.x, b.y);
        }
    }

    for (const stageId of ROAD_ORDER) {
        const p = placePosition(stageId);
        const vertex = STAGE_VERTEX[stageId];
        if (!p || !vertex) {
            continue;
        }
        PLACE_ART[vertex](g, p.x, p.y);
        const below = p.y > s(140);
        const label = scene.add.text(p.x, below ? p.y - 62 : p.y + 50, I18n.t(`place.${stageId}`), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '24px', color: '#fff4c2',
            stroke: '#1a1226', strokeThickness: 6, rtl: I18n.isRtl()
        }).setOrigin(0.5);
        if (done.includes(stageId)) {
            g.fillStyle(0xffd75e, 1).fillCircle(p.x + 34, p.y - 30, 13);
            g.lineStyle(4, 0x1a1226, 1).beginPath().moveTo(p.x + 27, p.y - 30).lineTo(p.x + 32, p.y - 24)
                .lineTo(p.x + 41, p.y - 37).strokePath();
            label.setColor('#ffd75e');
        }
    }
}

function dashed (g: Phaser.GameObjects.Graphics, x1: number, y1: number, x2: number, y2: number): void {
    const length = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    const steps = Math.floor(length / 24);
    for (let i = 0; i < steps; i += 2) {
        const t1 = i / steps;
        const t2 = Math.min(1, (i + 1) / steps);
        g.lineBetween(x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1, x1 + (x2 - x1) * t2, y1 + (y2 - y1) * t2);
    }
}

/** A tiny picture for each place, centred on (x, y), about 60 screen pixels wide. */
const PLACE_ART: Record<VertexId, (g: Phaser.GameObjects.Graphics, x: number, y: number) => void> = {
    // Ashvale Village: three houses.
    A: (g, x, y) => {
        for (const [dx, dy] of [[-22, 6], [0, -6], [22, 6]]) {
            g.fillStyle(0xe8d9b0, 1).fillRect(x + dx - 9, y + dy - 4, 18, 14);
            g.fillStyle(0xc0503a, 1).fillTriangle(x + dx - 12, y + dy - 3, x + dx + 12, y + dy - 3, x + dx, y + dy - 16);
            g.fillStyle(0x4a2c1a, 1).fillRect(x + dx - 3, y + dy + 3, 6, 7);
        }
    },
    // Whispering Wood: a clump of trees.
    C: (g, x, y) => {
        for (const [dx, dy, r] of [[-20, 4, 13], [0, -8, 16], [20, 4, 13], [-8, 12, 12], [10, 12, 12]]) {
            g.fillStyle(0x5a3a22, 1).fillRect(x + dx - 2, y + dy + r - 6, 4, 10);
            g.fillStyle(0x1f4d2a, 1).fillCircle(x + dx, y + dy, r);
            g.fillStyle(0x2f6b3a, 1).fillCircle(x + dx - 3, y + dy - 3, r * 0.6);
        }
    },
    // Hollow Cave: grey mountains with a dark mouth.
    E: (g, x, y) => {
        g.fillStyle(0x6b6b7a, 1).fillTriangle(x - 36, y + 18, x - 6, y - 26, x + 20, y + 18);
        g.fillStyle(0x8a8a99, 1).fillTriangle(x - 8, y + 18, x + 16, y - 16, x + 38, y + 18);
        g.fillStyle(0xffffff, 0.8).fillTriangle(x - 12, y - 18, x - 6, y - 26, x, y - 18);
        g.fillStyle(0x15121c, 1).fillEllipse(x + 2, y + 12, 18, 16);
    },
    // Lake Temple: water with a small white temple.
    B: (g, x, y) => {
        g.fillStyle(0x2f78b8, 1).fillEllipse(x, y + 6, 76, 36);
        g.fillStyle(0x6fb6ff, 0.6).fillEllipse(x - 10, y + 2, 30, 8);
        g.fillStyle(0xeeeeee, 1).fillRect(x - 12, y - 14, 24, 16);
        g.fillStyle(0xd0d0d8, 1).fillTriangle(x - 16, y - 14, x + 16, y - 14, x, y - 26);
        g.fillStyle(0x8a8a99, 1).fillRect(x - 8, y - 10, 3, 12).fillRect(x + 5, y - 10, 3, 12);
    },
    // The Castle: towers and a flag.
    D: (g, x, y) => {
        g.fillStyle(0x7a7690, 1).fillRect(x - 24, y - 10, 48, 26);
        g.fillStyle(0x8f8aa8, 1).fillRect(x - 30, y - 24, 14, 40).fillRect(x + 16, y - 24, 14, 40).fillRect(x - 7, y - 32, 14, 48);
        g.fillStyle(0x4a2c5e, 1).fillTriangle(x - 32, y - 24, x - 14, y - 24, x - 23, y - 38)
            .fillTriangle(x + 14, y - 24, x + 32, y - 24, x + 23, y - 38).fillTriangle(x - 9, y - 32, x + 9, y - 32, x, y - 48);
        g.lineStyle(2, 0x2a2238, 1).lineBetween(x, y - 48, x, y - 58);
        g.fillStyle(0xd94a4a, 1).fillTriangle(x, y - 58, x + 12, y - 54, x, y - 50);
        g.fillStyle(0x1a1226, 1).fillRect(x - 6, y + 4, 12, 12);
    }
};

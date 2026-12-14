import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { STAGE_VERTEX } from '../data/kingdomMap';
import type { VertexId } from '../data/kingdomMap';
import { I18n } from './I18n';

/** The kingdom picture (public/assets/map/kingdom_map.jpg, 1280x720, no words in it). */
export const KINGDOM_PICTURE_KEY = 'kingdom_map';

/**
 * Where each star point sits on the picture (its glowing marker), and where the
 * place's name goes, in screen pixels. The village's name goes in the blank
 * ribbon above it. Measured from the picture: change these if it is redrawn.
 */
const PLACES: Record<VertexId, { x: number; y: number; labelX: number; labelY: number }> = {
    A: { x: 639, y: 214, labelX: 640, labelY: 123 },
    B: { x: 895, y: 327, labelX: 928, labelY: 368 },
    C: { x: 810, y: 557, labelX: 813, labelY: 598 },
    D: { x: 468, y: 557, labelX: 454, labelY: 641 },
    E: { x: 378, y: 327, labelX: 360, labelY: 368 }
};
/** The blank banner at the top of the picture, for the map's title. */
const TITLE = { x: 640, y: 44 };
const ROAD_ORDER: readonly string[] = ['stage1', 'stage2', 'stage3', 'stage4', 'stage5'];

/** Screen position of a star point on the picture. */
export function vertexPosition (vertex: VertexId): { x: number; y: number } {
    return { x: PLACES[vertex].x, y: PLACES[vertex].y };
}

/** Screen position of a stage's place, or null for a stage outside the run. */
export function placePosition (stageId: string): { x: number; y: number } | null {
    const vertex = STAGE_VERTEX[stageId];
    return vertex ? vertexPosition(vertex) : null;
}

/**
 * The kingdom picture with the map title and the five place names written by
 * the game (so they follow the language). `done` places get a gold tick and a
 * gold name. Used by the map between stages and the Tab map.
 */
export function drawKingdom (scene: Phaser.Scene, done: readonly string[]): void {
    scene.add.image(0, 0, KINGDOM_PICTURE_KEY).setOrigin(0).setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    const rtl = I18n.isRtl();
    scene.add.text(TITLE.x, TITLE.y, I18n.t('kmap.title'), {
        fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '34px', color: '#e9d7a4',
        stroke: '#14121a', strokeThickness: 6, rtl
    }).setOrigin(0.5);

    const ticks = scene.add.graphics();
    for (const stageId of ROAD_ORDER) {
        const vertex = STAGE_VERTEX[stageId];
        if (!vertex) {
            continue;
        }
        const place = PLACES[vertex];
        const isDone = done.includes(stageId);
        scene.add.text(place.labelX, place.labelY, I18n.t(`place.${stageId}`), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '22px', color: isDone ? '#ffd75e' : '#fff4c2',
            stroke: '#1a1226', strokeThickness: 6, rtl
        }).setOrigin(0.5);
        if (isDone) {
            drawTick(ticks, place.x + 30, place.y - 26);
        }
    }
}

/** A gold coin with a dark tick, centred on (x, y). */
function drawTick (g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    g.fillStyle(0xffd75e, 1).fillCircle(x, y, 13);
    g.lineStyle(4, 0x1a1226, 1).beginPath().moveTo(x - 7, y).lineTo(x - 2, y + 6).lineTo(x + 7, y - 7).strokePath();
}

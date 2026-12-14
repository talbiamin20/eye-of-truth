import Phaser from 'phaser';
import { MAP_BOTTLE_FILL_MS, MAP_FLASH_MS, MAP_PULSE_MS, MAP_SHOW_MS } from '../config';
import { KINGDOM_MAP, MAP_VERTICES, STAGE_VERTEX, STAR_ORDER, litVertices, starLines } from '../data/kingdomMap';
import type { VertexId } from '../data/kingdomMap';
import { BottleGraphic } from '../systems/BottleGraphic';
import { GameState } from '../systems/GameState';
import { drawKingdom } from '../systems/KingdomArt';

// Code-drawn placeholder look until the team's kingdom map art exists.
// Sizes are in map pixels; everything is multiplied by KINGDOM_MAP.scale.
const BACKGROUND_COLOR = '#0d0b14';
const LINE_COLOR = 0xffe9a8;
const LINE_WIDTH = 1;
const POINT_LIT_COLOR = 0xffe9a8;
const POINT_DIM_COLOR = 0x4a4560;
const POINT_RADIUS = 4;
const PULSE_SCALE = 1.8;
/** The bottle in the corner of the map, in screen pixels. */
const BOTTLE = { x: 80, y: 680, unit: 6 };

/** What the Stage hands over when its point is activated. */
export type MapSceneData = {
    /** The stage whose point was just activated; its vertex pulses. */
    stageId: string;
    /** The stage to play after the map; null after the last stage (the ending). */
    nextStageId: string | null;
};

/**
 * The kingdom map between stages. It runs alone at zoom 1 (the Stage and UI
 * are stopped) and draws the five star points, the lit ones bright, and the
 * star lines that the lit points allow. After MAP_SHOW_MS, or on E, it starts
 * the next stage, or the ending after the last one.
 */
export class MapScene extends Phaser.Scene {
    private stageId = '';
    private nextStageId: string | null = null;
    private leaving = false;

    constructor () {
        super('Map');
    }

    init (data: MapSceneData): void {
        this.stageId = data.stageId;
        this.nextStageId = data.nextStageId;
        this.leaving = false;
    }

    create (): void {
        this.cameras.main.setBackgroundColor(BACKGROUND_COLOR);

        const lit = litVertices(GameState.activatedPoints);
        drawKingdom(this, GameState.activatedPoints);
        this.drawLines(lit);
        this.drawPoints(lit);
        this.fillBottle(lit.size);
        this.game.events.emit('sfx-request', 'sfx_point');

        // The fifth point closes the star (the D-A line is drawn with the rest).
        if (lit.size === STAR_ORDER.length) {
            this.cameras.main.flash(MAP_FLASH_MS, 255, 255, 255);
        }

        this.time.delayedCall(MAP_SHOW_MS, () => this.continue());

        // The E that activated the point may still be held: its key repeats
        // arrive as fresh key-downs here, so only a new press counts.
        this.input.keyboard?.on('keydown-E', (event: KeyboardEvent) => {
            if (!event.repeat) {
                this.continue();
            }
        });
    }

    private drawLines (lit: ReadonlySet<VertexId>): void {
        const graphics = this.add.graphics();
        graphics.lineStyle(LINE_WIDTH * KINGDOM_MAP.scale, LINE_COLOR, 1);

        for (const [from, to] of starLines(lit)) {
            const a = toScreen(from);
            const b = toScreen(to);
            graphics.lineBetween(a.x, a.y, b.x, b.y);
        }
    }

    /** Every vertex is drawn; the one this stage just lit pulses. */
    private drawPoints (lit: ReadonlySet<VertexId>): void {
        const newVertex = STAGE_VERTEX[this.stageId];

        for (const vertex of Object.keys(MAP_VERTICES) as VertexId[]) {
            const position = toScreen(vertex);
            const color = lit.has(vertex) ? POINT_LIT_COLOR : POINT_DIM_COLOR;
            // A ring round the place's picture (phase 6: the kingdom is drawn underneath).
            const point = this.add.circle(position.x, position.y, POINT_RADIUS * KINGDOM_MAP.scale * 2, color)
                .setFillStyle().setStrokeStyle(5, color, 1);

            if (vertex === newVertex) {
                this.tweens.add({
                    targets: point,
                    scale: PULSE_SCALE,
                    duration: MAP_PULSE_MS / 2,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });
            }
        }
    }

    /** The bottle fills by one point's share, from where it was before this stage. */
    private fillBottle (litCount: number): void {
        const bottle = new BottleGraphic(this, BOTTLE.x, BOTTLE.y, BOTTLE.unit);
        const share = { value: (litCount - 1) / STAR_ORDER.length };
        bottle.setFill(share.value);
        this.tweens.add({
            targets: share,
            value: litCount / STAR_ORDER.length,
            duration: MAP_BOTTLE_FILL_MS,
            ease: 'Sine.easeInOut',
            onUpdate: () => bottle.setFill(share.value)
        });
    }

    private continue (): void {
        if (this.leaving) {
            return;
        }

        this.leaving = true;
        if (this.nextStageId === null) {
            this.scene.start('Ending');
            return;
        }

        this.scene.start('Stage', { stageId: this.nextStageId });
    }
}

/** A vertex in screen pixels. */
function toScreen (vertex: VertexId): { x: number; y: number } {
    const point = MAP_VERTICES[vertex];
    return { x: point.x * KINGDOM_MAP.scale, y: point.y * KINGDOM_MAP.scale };
}

import Phaser from 'phaser';
import { KINGDOM_MAP, MAP_VERTICES, STAR_ORDER } from '../data/kingdomMap';
import { GameState } from '../systems/GameState';

// Placeholder look until the real ending (Task S.9): the closed star, glowing,
// on the kingdom map's dark background. No text, so no new text keys.
const BACKGROUND_COLOR = '#0d0b14';
const STAR_COLOR = 0xffe9a8;
const LINE_WIDTH = 1;
const GLOW_MIN_ALPHA = 0.4;
const GLOW_MS = 1600;

/**
 * Temporary ending, shown after the fifth stage's map. It draws the whole star
 * and waits; a fresh E press starts a new game (GameState is reset) on the
 * first stage of the run. Task S.9 replaces it with the real ending.
 */
export class EndingScene extends Phaser.Scene {
    private leaving = false;

    constructor () {
        super('Ending');
    }

    create (): void {
        this.leaving = false;
        this.cameras.main.setBackgroundColor(BACKGROUND_COLOR);

        const star = this.drawStar();
        this.tweens.add({
            targets: star,
            alpha: GLOW_MIN_ALPHA,
            duration: GLOW_MS / 2,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // The E that left the map may still be held: only a new press counts.
        this.input.keyboard?.on('keydown-E', (event: KeyboardEvent) => {
            if (!event.repeat) {
                this.newGame();
            }
        });
    }

    /** Every star line, the closing D-A included. */
    private drawStar (): Phaser.GameObjects.Graphics {
        const graphics = this.add.graphics();
        graphics.lineStyle(LINE_WIDTH * KINGDOM_MAP.scale, STAR_COLOR, 1);

        STAR_ORDER.forEach((from, index) => {
            const to = STAR_ORDER[(index + 1) % STAR_ORDER.length];
            const a = MAP_VERTICES[from];
            const b = MAP_VERTICES[to];
            graphics.lineBetween(
                a.x * KINGDOM_MAP.scale,
                a.y * KINGDOM_MAP.scale,
                b.x * KINGDOM_MAP.scale,
                b.y * KINGDOM_MAP.scale
            );
        });

        return graphics;
    }

    private newGame (): void {
        if (this.leaving) {
            return;
        }

        this.leaving = true;
        GameState.reset();
        this.scene.start('Stage', { stageId: GameState.firstStageId });
    }
}

import Phaser from 'phaser';
import { CREDITS_SCROLL_SPEED, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { CREDITS } from '../data/credits';
import { I18n } from '../systems/I18n';
import { drawMenuPanel } from '../systems/MenuBackdrop';
import { drawTitleBackdrop } from '../systems/TitleBackdrop';

// Layout in screen pixels.
const HEADING_SIZE = 56;
const NAME_SIZE = 30;
const DETAIL_SIZE = 22;
const ROW_GAP = 46;
const BLOCK_GAP = 60;
const HEADING_GAP = 110;
const NAME_COLOR = '#ffe9a8';
const DETAIL_COLOR = '#b9b3cc';
/** After the last row leaves the screen, the title screen comes back. */
const END_MARGIN = 40;

/**
 * Every external asset (src/data/credits.ts, the same list as CREDITS.md),
 * scrolling upward. Esc, Enter, Space or E goes back to the title; so does the
 * end of the list. Shown from the title and after the ending.
 */
export class CreditsScene extends Phaser.Scene {
    private column: Phaser.GameObjects.Container | null = null;
    private columnHeight = 0;
    private leaving = false;

    constructor () {
        super('Credits');
    }

    create (): void {
        this.leaving = false;
        drawTitleBackdrop(this, false);
        drawMenuPanel(this, GAME_HEIGHT / 2, 980, GAME_HEIGHT + 60);
        this.buildColumn();

        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            const leaveKeys = ['Escape', 'Enter', 'Space', 'KeyE'];
            if (!event.repeat && leaveKeys.includes(event.code)) {
                this.leave();
            }
        });
        this.input.on('pointerdown', () => this.leave());
    }

    update (_time: number, delta: number): void {
        const column = this.column;
        if (!column) {
            return;
        }

        column.y -= (CREDITS_SCROLL_SPEED * delta) / 1000;
        if (column.y + this.columnHeight < -END_MARGIN) {
            this.leave();
        }
    }

    private buildColumn (): void {
        const column = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT);
        let y = 0;

        column.add(this.line(y, I18n.t('ui.credits'), HEADING_SIZE, NAME_COLOR, I18n.isRtl()));
        y += HEADING_GAP;

        for (const row of CREDITS) {
            column.add(this.line(y, row.name, NAME_SIZE, NAME_COLOR, false));
            y += ROW_GAP;
            column.add(this.line(y, `${row.author}  ·  ${row.license}`, DETAIL_SIZE, DETAIL_COLOR, false));
            y += BLOCK_GAP;
        }

        this.column = column;
        this.columnHeight = y;
    }

    private line (y: number, text: string, size: number, color: string, rtl: boolean): Phaser.GameObjects.Text {
        return this.add.text(0, y, text, {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: `${size}px`,
            color,
            rtl
        }).setOrigin(0.5, 0);
    }

    private leave (): void {
        if (this.leaving) {
            return;
        }
        this.leaving = true;
        this.scene.start('Title');
    }
}

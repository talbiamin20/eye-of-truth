import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { I18n } from '../systems/I18n';
import { addHeading, drawOverlay } from '../systems/MenuBackdrop';
import { MenuList } from '../systems/MenuList';

// Layout in screen pixels.
const HEADING_Y = 220;
const HEADING_SIZE = 72;
const HEADING_COLOR = '#e06666';
const MENU_Y = 380;
const MENU_SPACING = 72;
const MENU_FONT_SIZE = 38;
const OVERLAY_ALPHA = 0.8;

/**
 * The death screen over the paused stage: "You have fallen.", Retry stage and
 * Quit to title. Retry rebuilds the same stage from its data, so hearts, the
 * key, the gate and the fight all start over; the run's lit points stay.
 */
export class DeathScene extends Phaser.Scene {
    private stageId = '';

    constructor () {
        super('Death');
    }

    init (data: { stageId: string }): void {
        this.stageId = data.stageId;
    }

    create (): void {
        drawOverlay(this, OVERLAY_ALPHA);
        addHeading(this, HEADING_Y, I18n.t('ui.died'), HEADING_SIZE, I18n.isRtl(), HEADING_COLOR);

        new MenuList(this, [
            // Starting the paused Stage restarts it; this scene stops with it.
            { key: 'ui.retry', select: () => this.scene.start('Stage', { stageId: this.stageId }) },
            { key: 'ui.quit', select: () => this.quit() }
        ], {
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE
        });
    }

    private quit (): void {
        this.scene.stop('UI');
        this.scene.stop('Stage');
        this.scene.start('Title');
    }
}

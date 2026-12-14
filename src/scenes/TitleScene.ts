import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { GameState } from '../systems/GameState';
import { I18n } from '../systems/I18n';
import { addHeading, drawStarBackdrop } from '../systems/MenuBackdrop';
import { MenuList } from '../systems/MenuList';

// Layout in screen pixels.
const TITLE_Y = 210;
const TITLE_SIZE = 104;
const MENU_Y = 420;
const MENU_SPACING = 72;
const MENU_FONT_SIZE = 40;

/**
 * The first screen: the game title and Start, Settings, Credits. Start begins a
 * new run on the first stage (GameState is reset).
 */
export class TitleScene extends Phaser.Scene {
    constructor () {
        super('Title');
    }

    create (data?: { index?: number }): void {
        drawStarBackdrop(this);
        addHeading(this, TITLE_Y, I18n.t('ui.title'), TITLE_SIZE, I18n.isRtl());
        this.game.events.emit('music-request', 'music_title');

        new MenuList(this, [
            { key: 'ui.start', select: () => this.startGame() },
            { key: 'ui.settings', select: () => this.scene.start('Settings', { returnTo: 'Title' }) },
            { key: 'ui.credits', select: () => this.scene.start('Credits') }
        ], {
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            startIndex: data?.index
        });
    }

    private startGame (): void {
        GameState.reset();
        this.scene.start('Stage', { stageId: GameState.firstStageId });
    }
}

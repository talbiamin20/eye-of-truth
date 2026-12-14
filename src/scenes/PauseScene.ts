import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { I18n } from '../systems/I18n';
import { addHeading, drawOverlay } from '../systems/MenuBackdrop';
import { MenuList } from '../systems/MenuList';

// Layout in screen pixels.
const HEADING_Y = 190;
const HEADING_SIZE = 64;
const MENU_Y = 330;
const MENU_SPACING = 72;
const MENU_FONT_SIZE = 38;

/**
 * Esc during play: the Stage and its UI are paused underneath. Resume (or Esc)
 * gives the game back, Settings opens over this screen, Quit goes to the title.
 */
export class PauseScene extends Phaser.Scene {
    constructor () {
        super('Pause');
    }

    create (): void {
        drawOverlay(this);
        addHeading(this, HEADING_Y, I18n.t('ui.title'), HEADING_SIZE, I18n.isRtl());

        const resume = (): void => this.resumeGame();
        new MenuList(this, [
            { key: 'ui.resume', select: resume },
            { key: 'ui.settings', select: () => this.openSettings() },
            { key: 'ui.quit', select: () => this.quit() }
        ], {
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            onBack: resume
        });

        // Settings may change the language: rebuild this screen when it wakes.
        // This emitter outlives a restart, so the listener goes with the scene.
        const onWake = (): void => {
            this.scene.restart();
        };
        this.events.on(Phaser.Scenes.Events.WAKE, onWake);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off(Phaser.Scenes.Events.WAKE, onWake);
        });
    }

    private resumeGame (): void {
        this.scene.resume('Stage');
        this.scene.resume('UI');
        this.scene.stop();
    }

    private openSettings (): void {
        this.scene.launch('Settings', { returnTo: 'Pause' });
        this.scene.sleep();
    }

    private quit (): void {
        this.scene.stop('UI');
        this.scene.stop('Stage');
        this.scene.start('Title');
    }
}

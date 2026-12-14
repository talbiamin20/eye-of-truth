import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { I18n } from '../systems/I18n';
import { addHeading, drawMenuPanel } from '../systems/MenuBackdrop';
import { drawTitleBackdrop } from '../systems/TitleBackdrop';
import { MenuList } from '../systems/MenuList';
import { Settings } from '../systems/Settings';

/** Where Back goes: the title screen, or the pause screen it sleeps under. */
export type SettingsSceneData = {
    returnTo: 'Title' | 'Pause';
    index?: number;
};

// Layout in screen pixels.
const HEADING_Y = 130;
const HEADING_SIZE = 60;
const MENU_Y = 226;
const MENU_SPACING = 62;
const MENU_FONT_SIZE = 32;

/**
 * Language, difficulty, music volume, effects volume, fullscreen, controls, Back. Every change applies
 * at once and is saved (Settings). Reached from the title and the pause screen.
 */
export class SettingsScene extends Phaser.Scene {
    private returnTo: SettingsSceneData['returnTo'] = 'Title';
    private menu: MenuList | null = null;

    private readonly onFullscreenChanged = (): void => this.menu?.refresh();

    constructor () {
        super('Settings');
    }

    init (data: SettingsSceneData): void {
        this.returnTo = data.returnTo ?? 'Title';
    }

    create (data: SettingsSceneData): void {
        // Opaque, so it also covers a paused stage.
        drawTitleBackdrop(this, true);
        drawMenuPanel(this, 380, 820, 600);
        addHeading(this, HEADING_Y, I18n.t('ui.settings'), HEADING_SIZE, I18n.isRtl());

        this.menu = new MenuList(this, [
            { key: 'ui.language', adjust: () => this.toggleLanguage(), value: { kind: 'arrows' } },
            {
                key: 'ui.difficulty',
                adjust: (d) => Settings.stepDifficulty(d),
                value: { kind: 'text', get: () => I18n.t(`diff.${Settings.difficulty}`) }
            },
            { key: 'ui.music', adjust: (d) => Settings.stepMusic(d), value: { kind: 'bar', get: () => Settings.music } },
            { key: 'ui.sfx', adjust: (d) => Settings.stepSfx(d), value: { kind: 'bar', get: () => Settings.sfx } },
            {
                key: 'ui.fullscreen',
                adjust: () => this.scale.toggleFullscreen(),
                value: { kind: 'toggle', get: () => this.scale.isFullscreen }
            },
            { key: 'ui.controls', select: () => this.scene.start('Controls', { returnTo: this.returnTo }) },
            { key: 'ui.back', select: () => this.back() }
        ], {
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            startIndex: data.index,
            onBack: () => this.back()
        });

        this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, this.onFullscreenChanged);
        this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, this.onFullscreenChanged);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, this.onFullscreenChanged);
            this.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, this.onFullscreenChanged);
            this.menu = null;
        });
    }

    /** Text direction is fixed when a Text is made, so the screen is rebuilt. */
    private toggleLanguage (): void {
        Settings.toggleLanguage();
        this.scene.restart({ returnTo: this.returnTo, index: this.menu?.selectedIndex ?? 0 });
    }

    private back (): void {
        if (this.returnTo === 'Pause') {
            this.scene.stop();
            this.scene.wake('Pause');
            return;
        }
        this.scene.start('Title', { index: 1 });
    }
}

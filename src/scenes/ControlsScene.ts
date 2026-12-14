import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { CONTROL_ACTIONS, Controls } from '../systems/Controls';
import type { ControlAction } from '../systems/Controls';
import { I18n } from '../systems/I18n';
import { addHeading, drawMenuPanel } from '../systems/MenuBackdrop';
import { MenuList } from '../systems/MenuList';
import { drawTitleBackdrop } from '../systems/TitleBackdrop';
import type { SettingsSceneData } from './SettingsScene';

// Layout in screen pixels.
const HEADING_Y = 92;
const MENU_Y = 168;
const MENU_SPACING = 44;
const MENU_FONT_SIZE = 26;
const FIXED_Y = 620;
const PROMPT_Y = 664;
/** The Settings row this screen was opened from, to come back to it. */
const SETTINGS_ROW = 5;

/**
 * Settings > Controls (phase 6): every rebindable action with its key. Choose
 * a row, press the new key (Esc cancels). A key already used by another action
 * swaps onto it. The fixed keys (mouse, Esc, M, arrows) are listed below.
 */
export class ControlsScene extends Phaser.Scene {
    private returnTo: SettingsSceneData['returnTo'] = 'Title';
    private menu: MenuList | null = null;
    private prompt: Phaser.GameObjects.Text | null = null;
    private waitingFor: ControlAction | null = null;

    private readonly onKey = (event: KeyboardEvent): void => {
        const action = this.waitingFor;
        if (!action) {
            return;
        }
        if (event.code !== 'Escape' && !Controls.bind(action, event.keyCode)) {
            this.prompt?.setText(I18n.t('ctl.taken'));
            return;
        }
        this.waitingFor = null;
        this.prompt?.setText(I18n.t('ctl.hint'));
        // The same key press must not also activate the menu row.
        this.time.delayedCall(80, () => {
            this.menu?.setEnabled(true);
            this.menu?.refresh();
        });
    };

    constructor () {
        super('Controls');
    }

    create (data: SettingsSceneData): void {
        this.returnTo = data.returnTo ?? 'Title';
        this.waitingFor = null;
        const rtl = I18n.isRtl();
        drawTitleBackdrop(this, true);
        drawMenuPanel(this, 380, 900, 680);
        addHeading(this, HEADING_Y, I18n.t('ui.controls'), 50, rtl);

        const rows = CONTROL_ACTIONS.map((action) => ({
            key: `ctl.${action}`,
            select: () => this.listen(action),
            value: { kind: 'text' as const, get: () => Controls.label(action) }
        }));
        this.menu = new MenuList(this, [
            ...rows,
            { key: 'ctl.reset', select: () => Controls.resetDefaults() },
            { key: 'ui.back', select: () => this.back() }
        ], {
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            startIndex: data.index,
            onBack: () => this.back()
        });

        const style = { fontFamily: 'Cairo', fontSize: '20px', color: '#b9b3cc', align: 'center', rtl };
        this.add.text(GAME_WIDTH / 2, FIXED_Y, I18n.t('ctl.fixed'), style).setOrigin(0.5);
        this.prompt = this.add.text(GAME_WIDTH / 2, PROMPT_Y, I18n.t('ctl.hint'), { ...style, color: '#ffe9a8', fontSize: '22px' }).setOrigin(0.5);

        this.input.keyboard?.on('keydown', this.onKey);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.input.keyboard?.off('keydown', this.onKey);
            this.menu = null;
            this.prompt = null;
        });
    }

    private listen (action: ControlAction): void {
        // Wait for the next key press; the press that chose the row is over.
        this.time.delayedCall(80, () => {
            this.waitingFor = action;
            this.menu?.setEnabled(false);
            this.prompt?.setText(I18n.t('ctl.press').replace('{action}', I18n.t(`ctl.${action}`)));
        });
    }

    private back (): void {
        this.scene.start('Settings', { returnTo: this.returnTo, index: SETTINGS_ROW });
    }
}

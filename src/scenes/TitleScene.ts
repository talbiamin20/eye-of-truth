import Phaser from 'phaser';
import { GameState } from '../systems/GameState';
import { I18n } from '../systems/I18n';
import { MenuList } from '../systems/MenuList';
import { drawTitleBackdrop } from '../systems/TitleBackdrop';

// Layout in screen pixels: everything sits in the right column, on the
// stone wall of the throne-room picture.
const COLUMN_X = 1060;
const COLUMN_W = 400;
const TITLE_Y = 150;
const TITLE_SIZE = 92;
const TAGLINE_Y = 300;
const MENU_Y = 400;
const MENU_SPACING = 72;
const MENU_FONT_SIZE = 32;
const PANEL_W = 300;
const PANEL_H = 56;
const HINT_Y = 680;
const FADE_MS = 450;
const GOLD = 0xffd75e;

/**
 * The first screen: the throne-room picture with a few living touches, the
 * game title, a funny tagline and Start, Settings, Credits on lit panels. Start begins a new
 * run on the first stage (GameState is reset) after a short fade.
 */
export class TitleScene extends Phaser.Scene {
    private menu: MenuList | null = null;
    private panels: Phaser.GameObjects.Graphics | null = null;
    private leaving = false;

    constructor () {
        super('Title');
    }

    create (data?: { index?: number }): void {
        this.leaving = false;
        drawTitleBackdrop(this);
        this.addTitle();
        this.game.events.emit('music-request', 'music_title');

        this.panels = this.add.graphics();
        this.menu = new MenuList(this, [
            { key: 'ui.start', select: () => this.leave(() => this.startGame()) },
            { key: 'ui.settings', select: () => this.leave(() => this.scene.start('Settings', { returnTo: 'Title' })) },
            { key: 'ui.credits', select: () => this.leave(() => this.scene.start('Credits')) }
        ], {
            x: COLUMN_X,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            startIndex: data?.index
        });

        this.add.text(COLUMN_X, HINT_Y, I18n.t('ui.menu_hint'), {
            fontFamily: 'Cairo', fontSize: '20px', color: '#c9bfe6', rtl: I18n.isRtl(), stroke: '#05030c', strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0.85);
        this.cameras.main.fadeIn(FADE_MS);
    }

    update (time: number): void {
        // Three panels: cheap enough to redraw every frame, so the arrows can bob.
        this.drawPanels(this.menu?.selectedIndex ?? 0, time);
    }

    private addTitle (): void {
        const rtl = I18n.isRtl();
        const glow = this.add.image(COLUMN_X, TITLE_Y, 'glow').setScale(3.4, 2.2).setTint(0xffb347)
            .setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
        // Wraps to two lines ("Eye of / Truth") to fit the column. Arabic glyphs are taller, so less overlap.
        const title = this.add.text(COLUMN_X, TITLE_Y, I18n.t('ui.title'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: `${TITLE_SIZE}px`, color: '#ffe08a', rtl,
            align: 'center', lineSpacing: rtl ? -6 : -30, wordWrap: { width: COLUMN_W, useAdvancedWrap: true },
            stroke: '#3a1d00', strokeThickness: 12,
            shadow: { offsetX: 0, offsetY: 8, color: '#000000', blur: 12, fill: true, stroke: true }
        }).setOrigin(0.5);
        const tagline = this.add.text(COLUMN_X, TAGLINE_Y, I18n.t('ui.tagline'), {
            fontFamily: 'Cairo', fontSize: '24px', color: '#efe3c2', rtl, stroke: '#05030c', strokeThickness: 6,
            align: 'center', wordWrap: { width: COLUMN_W + 40, useAdvancedWrap: true }
        }).setOrigin(0.5);

        this.tweens.add({ targets: [title, glow], y: TITLE_Y - 8, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: glow, alpha: 0.6, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        title.setScale(0.6).setAlpha(0);
        this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 700, ease: 'Back.easeOut' });
        tagline.setAlpha(0);
        this.tweens.add({ targets: tagline, alpha: 1, delay: 500, duration: 600 });
    }

    private drawPanels (index: number, time: number): void {
        const g = this.panels;
        if (!g) {
            return;
        }
        g.clear();
        for (let i = 0; i < 3; i++) {
            const y = MENU_Y + i * MENU_SPACING;
            const on = i === index;
            const left = COLUMN_X - PANEL_W / 2;
            g.fillStyle(on ? 0x3a2414 : 0x140f22, on ? 0.92 : 0.7).fillRoundedRect(left, y - PANEL_H / 2, PANEL_W, PANEL_H, 14);
            g.lineStyle(on ? 3 : 2, on ? GOLD : 0x4a4060, 1).strokeRoundedRect(left, y - PANEL_H / 2, PANEL_W, PANEL_H, 14);
            if (on) {
                const bob = Math.sin(time / 180) * 5;
                const lx = left - 18 + bob;
                const rx = left + PANEL_W + 18 - bob;
                g.fillStyle(GOLD, 1).fillTriangle(lx, y - 10, lx, y + 10, lx + 14, y);
                g.fillTriangle(rx, y - 10, rx, y + 10, rx - 14, y);
            }
        }
    }

    /** Fade out once, then go. A second press during the fade is ignored. */
    private leave (next: () => void): void {
        if (this.leaving) {
            return;
        }
        this.leaving = true;
        this.menu?.setEnabled(false);
        this.cameras.main.fadeOut(FADE_MS, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, next);
    }

    private startGame (): void {
        GameState.reset();
        this.scene.start('Stage', { stageId: GameState.trainingStageId });
    }
}

import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { GameState } from '../systems/GameState';
import { I18n } from '../systems/I18n';
import { MenuList } from '../systems/MenuList';
import { drawTitleBackdrop } from '../systems/TitleBackdrop';

// Layout in screen pixels.
const TITLE_Y = 170;
const TITLE_SIZE = 112;
const TAGLINE_Y = 262;
const MENU_Y = 370;
const MENU_SPACING = 74;
const MENU_FONT_SIZE = 36;
const PANEL_W = 340;
const PANEL_H = 58;
const HINT_Y = 600;
const FADE_MS = 450;
const GOLD = 0xffd75e;

/**
 * The first screen: a living night scene drawn in code, the game title, a
 * funny tagline and Start, Settings, Credits on lit panels. Start begins a new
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
            x: GAME_WIDTH / 2,
            y: MENU_Y,
            spacing: MENU_SPACING,
            fontSize: MENU_FONT_SIZE,
            startIndex: data?.index
        });

        this.add.text(GAME_WIDTH / 2, HINT_Y, I18n.t('ui.menu_hint'), {
            fontFamily: 'Cairo', fontSize: '20px', color: '#a79fc4', rtl: I18n.isRtl()
        }).setOrigin(0.5).setAlpha(0.85);
        this.cameras.main.fadeIn(FADE_MS);
    }

    update (time: number): void {
        // Three panels: cheap enough to redraw every frame, so the arrows can bob.
        this.drawPanels(this.menu?.selectedIndex ?? 0, time);
    }

    private addTitle (): void {
        const rtl = I18n.isRtl();
        const glow = this.add.image(GAME_WIDTH / 2, TITLE_Y, 'glow').setScale(5.5, 1.5).setTint(0xffb347)
            .setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
        const title = this.add.text(GAME_WIDTH / 2, TITLE_Y, I18n.t('ui.title'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: `${TITLE_SIZE}px`, color: '#ffe08a', rtl,
            stroke: '#3a1d00', strokeThickness: 12,
            shadow: { offsetX: 0, offsetY: 8, color: '#000000', blur: 12, fill: true, stroke: true }
        }).setOrigin(0.5);
        const tagline = this.add.text(GAME_WIDTH / 2, TAGLINE_Y, I18n.t('ui.tagline'), {
            fontFamily: 'Cairo', fontSize: '28px', color: '#d8c9ff', rtl, stroke: '#0b0820', strokeThickness: 6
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
            const left = GAME_WIDTH / 2 - PANEL_W / 2;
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
        this.scene.start('Stage', { stageId: GameState.firstStageId });
    }
}

import Phaser from 'phaser';
import { BARK_SHOW_MS, GAME_WIDTH } from '../config';
import { I18n } from './I18n';

// Screen pixels: the HUD runs at zoom 1.
const COIN_X = 22;
const COIN_Y = 104;
const BAR_W = 460;
const BAR_H = 14;
const BAR_Y = 26;
const BANNER_Y = 170;
const COMBO_X = GAME_WIDTH - 24;
const COMBO_Y = 150;
const BARK_POOL = 3;
const BARK_OFFSET_Y = 20;
const GOLD = 0xffd75e;

/**
 * The phase 5 HUD: coin count, the level bar with its level, the wave banner,
 * the combo counter and the enemies' shouts. It only listens to Stage events.
 */
export class AdventureHud {
    private readonly scene: Phaser.Scene;
    private readonly world: Phaser.Scene;
    private readonly bar: Phaser.GameObjects.Graphics;
    private coinText!: Phaser.GameObjects.Text;
    private levelText!: Phaser.GameObjects.Text;
    private banner!: Phaser.GameObjects.Text;
    private combo!: Phaser.GameObjects.Text;
    private barks: Phaser.GameObjects.Text[] = [];
    private nextBark = 0;
    private level = 1;
    private coins = 0;
    private share = 0;

    constructor (scene: Phaser.Scene, world: Phaser.Scene) {
        this.scene = scene;
        this.world = world;
        scene.add.image(COIN_X, COIN_Y, 'coin').setScale(4).setOrigin(0, 0.5);
        this.bar = scene.add.graphics();
        this.build();
        this.listen();
    }

    /** Phaser fixes a Text's direction when it is made, so rebuild them all. */
    refreshLanguage (): void {
        [this.coinText, this.levelText, this.banner, this.combo, ...this.barks].forEach((t) => t.destroy());
        this.barks = [];
        this.build();
    }

    private build (): void {
        const rtl = I18n.isRtl();
        const style = { fontFamily: 'Cairo', fontStyle: 'bold', color: '#ffffff', rtl, stroke: '#000000', strokeThickness: 5 };
        this.coinText = this.scene.add.text(COIN_X + 34, COIN_Y, String(this.coins), { ...style, fontSize: '24px', color: '#ffd75e' }).setOrigin(0, 0.5);
        this.levelText = this.scene.add.text(GAME_WIDTH / 2 - BAR_W / 2 - 12, BAR_Y + BAR_H / 2, '', { ...style, fontSize: '22px' }).setOrigin(1, 0.5);
        this.banner = this.scene.add.text(GAME_WIDTH / 2, BANNER_Y, '', { ...style, fontSize: '54px', color: '#ffe08a', strokeThickness: 9 }).setOrigin(0.5).setVisible(false);
        this.combo = this.scene.add.text(COMBO_X, COMBO_Y, '', { ...style, fontSize: '34px', color: '#ff9a5e', strokeThickness: 7 }).setOrigin(1, 0.5).setVisible(false);
        for (let i = 0; i < BARK_POOL; i++) {
            this.barks.push(this.scene.add.text(0, 0, '', {
                fontFamily: 'Cairo', fontSize: '18px', color: '#1b1626', rtl,
                backgroundColor: '#fff8e1', padding: { x: 8, y: 3 }
            }).setOrigin(0.5, 1).setVisible(false));
        }
        this.drawBar();
    }

    /** A road group (`quiet`) shows no banner; an area wave may name itself (`banner`). */
    private onWave (n: number, total: number, banner: string | null, quiet: boolean): void {
        if (quiet) {
            return;
        }
        this.showBanner(I18n.t(banner ?? 'ui.wave').replace('{n}', String(n)).replace('{total}', String(total)));
    }

    private listen (): void {
        const handlers: Array<[string, (...args: never[]) => void]> = [
            ['coins-changed', (total: number, xp: number, needed: number, level: number) => this.onCoins(total, xp, needed, level)],
            ['wave-started', (n: number, total: number, banner: string | null, quiet: boolean) => this.onWave(n, total, banner, quiet)],
            ['wave-cleared', () => this.showBanner(I18n.t('ui.wave_clear'))],
            ['combo', (n: number) => this.showCombo(n)],
            ['bark', (x: number, y: number, key: string) => this.showBark(x, y, key)]
        ];
        handlers.forEach(([event, handler]) => this.world.events.on(event, handler));
        this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            handlers.forEach(([event, handler]) => this.world.events.off(event, handler));
        });
    }

    private onCoins (total: number, xp: number, needed: number, level: number): void {
        this.coins = total;
        this.coinText.setText(String(total));
        this.scene.tweens.add({ targets: this.coinText, scale: { from: 1.3, to: 1 }, duration: 120 });
        this.share = Phaser.Math.Clamp(xp / needed, 0, 1);
        this.level = level;
        this.drawBar();
    }

    private drawBar (): void {
        const left = GAME_WIDTH / 2 - BAR_W / 2;
        this.bar.clear();
        this.bar.fillStyle(0x000000, 0.6).fillRoundedRect(left - 3, BAR_Y - 3, BAR_W + 6, BAR_H + 6, 6);
        this.bar.fillStyle(0x3a3150, 1).fillRoundedRect(left, BAR_Y, BAR_W, BAR_H, 4);
        if (this.share > 0) {
            this.bar.fillStyle(GOLD, 1).fillRoundedRect(left, BAR_Y, Math.max(8, BAR_W * this.share), BAR_H, 4);
        }
        this.levelText.setText(I18n.t('ui.level').replace('{n}', String(this.level)));
    }

    private showBanner (text: string): void {
        const banner = this.banner.setText(text).setVisible(true).setAlpha(1);
        this.scene.tweens.killTweensOf(banner);
        this.scene.tweens.add({ targets: banner, scale: { from: 2.2, to: 1 }, duration: 320, ease: 'Back.easeOut' });
        this.scene.tweens.add({ targets: banner, alpha: 0, delay: 1300, duration: 400, onComplete: () => banner.setVisible(false) });
    }

    private showCombo (n: number): void {
        const combo = this.combo.setText(I18n.t('ui.combo').replace('{n}', String(n))).setVisible(true).setAlpha(1);
        this.scene.tweens.killTweensOf(combo);
        this.scene.tweens.add({ targets: combo, scale: { from: 1.5, to: 1 }, angle: { from: -8, to: 0 }, duration: 200 });
        this.scene.tweens.add({ targets: combo, alpha: 0, delay: 1200, duration: 400, onComplete: () => combo.setVisible(false) });
    }

    /** A shout at a world position, placed once (it does not follow the enemy). */
    private showBark (x: number, y: number, key: string): void {
        const camera = this.world.cameras.main;
        const bark = this.barks[this.nextBark];
        this.nextBark = (this.nextBark + 1) % this.barks.length;
        const sx = Phaser.Math.Clamp((x - camera.worldView.x) * camera.zoom, 120, GAME_WIDTH - 120);
        const sy = Math.max(60, (y - camera.worldView.y) * camera.zoom - BARK_OFFSET_Y);
        bark.setText(I18n.t(key)).setPosition(sx, sy).setVisible(true).setAlpha(1);
        this.scene.tweens.killTweensOf(bark);
        this.scene.tweens.add({ targets: bark, y: sy - 16, scale: { from: 0.6, to: 1 }, duration: 220, ease: 'Back.easeOut' });
        this.scene.tweens.add({ targets: bark, alpha: 0, delay: BARK_SHOW_MS, duration: 300, onComplete: () => bark.setVisible(false) });
    }
}

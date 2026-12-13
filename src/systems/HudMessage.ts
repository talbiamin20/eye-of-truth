import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { I18n } from './I18n';

// Screen pixels: this lives in the UI scene, which runs at zoom 1.
const FONT_SIZE = 22;
const BOTTOM_MARGIN = 110;

/**
 * One line of feedback at the bottom of the screen ("The gate is locked.").
 * It hides itself after the given time. The timer belongs to the UI scene, so a
 * stage restart cannot leave a message running.
 */
export class HudMessage {
    private readonly scene: Phaser.Scene;
    private text: Phaser.GameObjects.Text;
    private hideTimer: Phaser.Time.TimerEvent | null = null;
    /** The key of the line on screen, so a language change can retranslate it. */
    private currentKey: string | null = null;
    /** The direction the current Text object was built for. */
    private builtRtl: boolean | null = null;

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        this.text = this.build();
    }

    /** Without a duration the line stays until the next `show` or the scene ends. */
    show (key: string, durationMs?: number): void {
        this.currentKey = key;
        this.text.setText(I18n.t(key)).setVisible(true);

        this.hideTimer?.remove();
        this.hideTimer = null;
        if (durationMs === undefined) {
            return;
        }

        this.hideTimer = this.scene.time.delayedCall(durationMs, () => {
            this.hideTimer = null;
            this.text.setVisible(false);
        });
    }

    /** Phaser applies the RTL setup only when a Text is created, so rebuild. */
    refreshLanguage (): void {
        if (I18n.isRtl() === this.builtRtl) {
            return;
        }

        const wasVisible = this.text.visible;
        this.text.destroy();
        this.text = this.build();
        this.text.setVisible(wasVisible);

        if (this.currentKey) {
            this.text.setText(I18n.t(this.currentKey));
        }
    }

    private build (): Phaser.GameObjects.Text {
        this.builtRtl = I18n.isRtl();

        return this.scene.add
            .text(GAME_WIDTH / 2, GAME_HEIGHT - BOTTOM_MARGIN, '', {
                fontFamily: 'Cairo',
                fontSize: `${FONT_SIZE}px`,
                color: '#ffffff',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                padding: { x: 10, y: 5 },
                rtl: this.builtRtl
            })
            .setOrigin(0.5, 1)
            .setVisible(false);
    }
}

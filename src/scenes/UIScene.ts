import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { Debug, DEBUG_OVERLAY_REFRESH_MS } from '../systems/Debug';

/**
 * Screen-space UI. It runs at zoom 1, above the zoomed world, so text stays sharp.
 */
export class UIScene extends Phaser.Scene {
    constructor () {
        super('UI');
    }

    create (): void {
        // Temporary hard-coded label; replaced by I18n.t('ui.title') in Task 1.8.
        this.add.text(16, 16, 'Eye of Truth', {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: '32px',
            color: '#ffffff'
        }).setOrigin(0, 0);

        Debug.init(this);

        if (Debug.active) {
            this.createDebugOverlay();
        }
    }

    update (): void {
        Debug.update();
    }

    /** Small top-right panel: FPS, active bolts and the registered hotkeys. */
    private createDebugOverlay (): void {
        const overlay = this.add.text(GAME_WIDTH - 8, 8, Debug.getOverlayText(), {
            fontFamily: 'Cairo',
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            padding: { x: 6, y: 4 },
            align: 'right'
        }).setOrigin(1, 0);

        this.time.addEvent({
            delay: DEBUG_OVERLAY_REFRESH_MS,
            loop: true,
            callback: () => overlay.setText(Debug.getOverlayText())
        });
    }
}

import Phaser from 'phaser';
import { createPlaceholderTextures } from '../systems/PlaceholderTextures';

/**
 * Generates the placeholder textures and waits until the Cairo font is really
 * available, then starts the game. A font from CSS loads lazily, and a Text
 * object drawn before it arrives keeps the fallback font, so the font must be
 * loaded before the first text appears.
 */
export class BootScene extends Phaser.Scene {
    constructor () {
        super('Boot');
    }

    create (): void {
        createPlaceholderTextures(this);
        void this.loadFontsThenStart();
    }

    private async loadFontsThenStart (): Promise<void> {
        // The sample text tells the FontFace API which glyphs (and subsets) to load.
        await Promise.all([
            document.fonts.load('400 32px "Cairo"', 'Eye of Truth'),
            document.fonts.load('700 32px "Cairo"', 'Eye of Truth'),
            document.fonts.load('400 32px "Cairo"', 'عين الحقيقة')
        ]);

        this.scene.start('Stage');
    }
}

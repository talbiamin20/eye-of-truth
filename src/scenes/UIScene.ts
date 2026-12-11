import Phaser from 'phaser';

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
    }
}

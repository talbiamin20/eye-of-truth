import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, KING_HEARTS } from '../config';
import { Debug, DEBUG_OVERLAY_REFRESH_MS } from '../systems/Debug';
import { I18n } from '../systems/I18n';

// HUD presentation tuning (not balance numbers, so they stay in this scene).
const HEART_SCALE = 3;
const HEART_STEP = 30;
const HEART_X = 16;
const HEART_Y = 56;
const DEAD_FONT_SIZE = 64;

/**
 * Screen-space UI. It runs at zoom 1, above the zoomed world, so text stays sharp.
 */
export class UIScene extends Phaser.Scene {
    private title!: Phaser.GameObjects.Text;
    private hearts: Phaser.GameObjects.Image[] = [];
    private deadText: Phaser.GameObjects.Text | null = null;

    private readonly onLanguageChanged = (): void => {
        this.title.setText(I18n.t('ui.title'));
    };

    constructor () {
        super('UI');
    }

    create (): void {
        this.title = this.add.text(16, 16, I18n.t('ui.title'), {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: '32px',
            color: '#ffffff'
        }).setOrigin(0, 0);

        this.createHearts();
        this.listenToStage();
        I18n.events.on('language-changed', this.onLanguageChanged);
        Debug.addHotkey('L', 'language', () => I18n.toggle());
        Debug.init(this);

        if (Debug.active) {
            this.createDebugOverlay();
        }
    }

    update (): void {
        Debug.update();
    }

    /** Full hearts at boot. The Stage announces later changes on its events. */
    private createHearts (): void {
        for (let i = 0; i < KING_HEARTS; i++) {
            this.hearts.push(
                this.add.image(HEART_X + i * HEART_STEP, HEART_Y, 'heart_full')
                    .setOrigin(0, 0)
                    .setScale(HEART_SCALE)
            );
        }
    }

    /** The Stage emitter outlives this scene, so remove both listeners on shutdown. */
    private listenToStage (): void {
        const stage = this.scene.get<Phaser.Scene>('Stage');
        const onHeartsChanged = (current: number, max: number): void => {
            this.drawHearts(current, max);
        };
        const onPlayerDied = (): void => {
            this.showDead();
        };

        stage.events.on('hearts-changed', onHeartsChanged);
        stage.events.on('player-died', onPlayerDied);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            stage.events.off('hearts-changed', onHeartsChanged);
            stage.events.off('player-died', onPlayerDied);
            I18n.events.off('language-changed', this.onLanguageChanged);
            this.hearts = [];
            this.deadText = null;
        });
    }

    /** Swaps textures by index; extra slots above max are hidden. */
    private drawHearts (current: number, max: number): void {
        this.hearts.forEach((heart, index) => {
            heart.setTexture(index < current ? 'heart_full' : 'heart_empty');
            heart.setVisible(index < max);
        });

        if (current > 0) {
            this.deadText?.setVisible(false);
        }
    }

    /** Temporary death marker, replaced by the real Death screen later. */
    private showDead (): void {
        if (this.deadText) {
            this.deadText.setVisible(true);
            return;
        }

        this.deadText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'DEAD', {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: `${DEAD_FONT_SIZE}px`,
            color: '#ffffff'
        }).setOrigin(0.5);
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

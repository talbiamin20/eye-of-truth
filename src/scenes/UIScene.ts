import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, KING_HEARTS } from '../config';
import { Debug, DEBUG_OVERLAY_REFRESH_MS } from '../systems/Debug';
import { DialogueBox } from '../systems/DialogueBox';
import type { DialogueLine } from '../systems/DialogueBox';
import { I18n } from '../systems/I18n';
import { InteractHint } from '../systems/InteractHint';
import type { HintTarget } from '../systems/InteractHint';

// HUD presentation tuning (not balance numbers, so they stay in this scene).
const HEART_SCALE = 3;
const HEART_STEP = 30;
const HEART_X = 16;
const HEART_Y = 56;
const DEAD_FONT_SIZE = 64;

/** Debug-only sample conversation: Sir Cassian's five lines (docs/TEXTS.md). */
const TEST_DIALOGUE: DialogueLine[] = [
    { speaker: 'name.cassian', text: 'hero5.1' },
    { speaker: 'name.cassian', text: 'hero5.2' },
    { speaker: 'name.king', text: 'hero5.3' },
    { speaker: 'name.cassian', text: 'hero5.4' },
    { speaker: 'name.king', text: 'hero5.5' }
];

/**
 * Screen-space UI. It runs at zoom 1, above the zoomed world, so text stays sharp.
 */
export class UIScene extends Phaser.Scene {
    private title!: Phaser.GameObjects.Text;
    private hearts: Phaser.GameObjects.Image[] = [];
    private deadText: Phaser.GameObjects.Text | null = null;
    private dialogue!: DialogueBox;
    private hint!: InteractHint;

    private readonly onLanguageChanged = (): void => {
        this.title.setText(I18n.t('ui.title'));
        this.dialogue.refreshLanguage();
        this.hint.refreshLanguage();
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
        this.createDialogue();
        this.hint = new InteractHint(this, this.scene.get<Phaser.Scene>('Stage'));
        this.listenToStage();
        I18n.events.on('language-changed', this.onLanguageChanged);
        Debug.addHotkey('L', 'language', () => I18n.toggle());
        Debug.init(this);

        if (Debug.active) {
            this.createDebugOverlay();
        }
    }

    update (_time: number, delta: number): void {
        Debug.update();
        this.dialogue.update(delta);
        this.hint.update(this.dialogue.isOpen());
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

    /**
     * The box's own emitter dies with the box, so it needs no cleanup. Dialogue
     * is gameplay state though, so both edges are forwarded to the Stage.
     */
    private createDialogue (): void {
        this.dialogue = new DialogueBox(this);
        this.dialogue.events.on('opened', () => this.announceToStage('dialogue-started'));
        this.dialogue.events.on('closed', () => this.announceToStage('dialogue-finished'));
        Debug.addHotkey('T', 'dialogue', () => this.dialogue.start(TEST_DIALOGUE));
    }

    private announceToStage (event: 'dialogue-started' | 'dialogue-finished'): void {
        this.scene.get<Phaser.Scene>('Stage').events.emit(event);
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

        const onDialogueRequested = (lines: DialogueLine[]): void => {
            this.dialogue.start(lines);
        };
        const onDialogueAdvance = (): void => {
            this.dialogue.advance();
        };
        const onHintChanged = (target: HintTarget): void => {
            this.hint.setTarget(target);
        };

        stage.events.on('hearts-changed', onHeartsChanged);
        stage.events.on('player-died', onPlayerDied);
        stage.events.on('dialogue-requested', onDialogueRequested);
        stage.events.on('dialogue-advance', onDialogueAdvance);
        stage.events.on('npc-hint-changed', onHintChanged);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            stage.events.off('hearts-changed', onHeartsChanged);
            stage.events.off('player-died', onPlayerDied);
            stage.events.off('dialogue-requested', onDialogueRequested);
            stage.events.off('dialogue-advance', onDialogueAdvance);
            stage.events.off('npc-hint-changed', onHintChanged);
            I18n.events.off('language-changed', this.onLanguageChanged);
            // A dialogue cannot survive this scene, and the Stage must get its
            // input back even if the scene stops mid-conversation.
            this.dialogue.close();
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

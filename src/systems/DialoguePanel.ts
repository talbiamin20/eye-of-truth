import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { I18n } from './I18n';

// Panel geometry and typography in screen pixels: the UI scene runs at zoom 1,
// so these are the real sizes. The text column is narrower than the screen on
// purpose, so a full speech line stays inside two lines in both languages.
const PANEL_WIDTH = 760;
const PANEL_HEIGHT = 190;
const PANEL_BOTTOM_MARGIN = 32;
const PANEL_PADDING = 30;
// Opaque on purpose: a translucent panel lets the world show through, and an
// NPC standing behind the box reads as a brown square inside the dialogue.
const PANEL_FILL_ALPHA = 1;
const PANEL_BORDER_ALPHA = 0.35;
const SPEAKER_FONT_SIZE = 22;
const LINE_FONT_SIZE = 30;
const SPEAKER_BLOCK_HEIGHT = 38;

const PANEL_X = (GAME_WIDTH - PANEL_WIDTH) / 2;
const PANEL_Y = GAME_HEIGHT - PANEL_BOTTOM_MARGIN - PANEL_HEIGHT;
const TEXT_WIDTH = PANEL_WIDTH - PANEL_PADDING * 2;
const TEXT_LEFT = PANEL_X + PANEL_PADDING;
const TEXT_RIGHT = PANEL_X + PANEL_WIDTH - PANEL_PADDING;
const SPEAKER_Y = PANEL_Y + PANEL_PADDING;
const LINE_Y = SPEAKER_Y + SPEAKER_BLOCK_HEIGHT;

/**
 * The visible half of the dialogue: the bottom panel, the speaker name and the
 * line. It knows the layout rules for both languages and nothing about timing.
 */
export class DialoguePanel {
    private readonly scene: Phaser.Scene;
    private readonly root: Phaser.GameObjects.Container;
    private speakerText: Phaser.GameObjects.Text | null = null;
    private lineText: Phaser.GameObjects.Text | null = null;
    /** The direction the current Text objects were built for. */
    private builtRtl: boolean | null = null;

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        this.root = scene.add.container(0, 0, [this.createPanel()]);
        this.root.setVisible(false);
        this.buildTexts();
    }

    setVisible (visible: boolean): void {
        this.root.setVisible(visible);
    }

    /** Shows a speaker and a (possibly partly revealed) line, both translated. */
    show (speaker: string, line: string): void {
        this.speakerText?.setText(speaker);
        this.lineText?.setText(line);
    }

    setLine (line: string): void {
        this.lineText?.setText(line);
    }

    /**
     * Phaser sets the text direction once, when a Text object is created (its
     * RTL setup needs a hidden canvas in the DOM), so a language change needs
     * new Text objects rather than a restyle. The caller re-shows the line.
     */
    refreshLanguage (): void {
        if (I18n.isRtl() !== this.builtRtl) {
            this.buildTexts();
        }
    }

    private createPanel (): Phaser.GameObjects.Rectangle {
        return this.scene.add
            .rectangle(PANEL_X, PANEL_Y, PANEL_WIDTH, PANEL_HEIGHT, 0x000000, PANEL_FILL_ALPHA)
            .setOrigin(0, 0)
            .setStrokeStyle(2, 0xffffff, PANEL_BORDER_ALPHA);
    }

    /** English is left aligned from the panel's left edge, Arabic right aligned. */
    private buildTexts (): void {
        this.speakerText?.destroy();
        this.lineText?.destroy();

        const rtl = I18n.isRtl();
        this.builtRtl = rtl;
        const x = rtl ? TEXT_RIGHT : TEXT_LEFT;
        const originX = rtl ? 1 : 0;

        this.speakerText = this.scene.add.text(x, SPEAKER_Y, '', {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: `${SPEAKER_FONT_SIZE}px`,
            color: '#ffd479',
            align: rtl ? 'right' : 'left',
            rtl
        }).setOrigin(originX, 0);

        this.lineText = this.scene.add.text(x, LINE_Y, '', {
            fontFamily: 'Cairo',
            fontSize: `${LINE_FONT_SIZE}px`,
            color: '#ffffff',
            align: rtl ? 'right' : 'left',
            rtl,
            wordWrap: { width: TEXT_WIDTH, useAdvancedWrap: true }
        }).setOrigin(originX, 0);

        this.root.add([this.speakerText, this.lineText]);
    }
}

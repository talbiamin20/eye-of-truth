import Phaser from 'phaser';
import { TYPEWRITER_CPS } from '../config';
import { DialoguePanel } from './DialoguePanel';
import { I18n } from './I18n';

/** One dialogue line. Both fields are I18n keys, never visible text. */
export type DialogueLine = {
    speaker: string;
    text: string;
};

/**
 * Runs a conversation: one line at a time, revealed character by character,
 * advanced by `advance()`. The panel itself is `DialoguePanel`.
 *
 * It does not read the keyboard: InputSystem is the only keyboard reader, and
 * the Stage turns a press into `advance()` through events. Two scenes reading
 * the same key race each other by a frame, which made the press that opens a
 * box also skip its first line.
 *
 * It announces itself with `opened` and `closed` on its own emitter. The scene
 * that owns it forwards those to the game, so this class never imports gameplay
 * code and gameplay never imports this class.
 */
export class DialogueBox {
    /** `opened` when the first line appears, `closed` after the last one. */
    readonly events = new Phaser.Events.EventEmitter();

    private readonly panel: DialoguePanel;
    private lines: DialogueLine[] = [];
    private index = 0;
    private revealed = 0;
    private revealCarry = 0;
    /** Owned here, not read from the panel: the panel is gone at scene shutdown. */
    private open = false;

    constructor (scene: Phaser.Scene) {
        this.panel = new DialoguePanel(scene);
    }

    isOpen (): boolean {
        return this.open;
    }

    /** Shows a whole conversation, starting with the first line. */
    start (lines: DialogueLine[]): void {
        if (lines.length === 0) {
            return;
        }

        this.lines = lines;
        this.index = 0;
        this.open = true;
        this.panel.setVisible(true);
        this.showLine();
        this.events.emit('opened');
    }

    /** Called every frame by the owning scene. `delta` keeps typing FPS-independent. */
    update (delta: number): void {
        if (this.open) {
            this.type(delta);
        }
    }

    /**
     * Hides the panel and announces `closed`. Does nothing when already closed.
     * Safe to call from a scene shutdown, where the panel is already destroyed.
     */
    close (): void {
        if (!this.open) {
            return;
        }

        this.open = false;
        this.panel.setVisible(false);
        this.lines = [];
        this.index = 0;
        this.revealed = 0;
        this.revealCarry = 0;
        this.events.emit('closed');
    }

    /** Rebuilds the panel's text objects when the language changes direction. */
    refreshLanguage (): void {
        this.panel.refreshLanguage();
        this.render();
    }

    /** While typing, the first press shows the whole line; after that it goes on. */
    advance (): void {
        if (!this.open) {
            return;
        }

        const line = this.lines[this.index];
        if (!line) {
            return;
        }

        const full = I18n.t(line.text);
        if (this.revealed < full.length) {
            this.revealed = full.length;
            this.revealCarry = full.length;
            this.panel.setLine(full);
            return;
        }

        if (this.index + 1 >= this.lines.length) {
            this.close();
            return;
        }

        this.index += 1;
        this.showLine();
    }

    private showLine (): void {
        this.revealed = 0;
        this.revealCarry = 0;
        this.render();
    }

    /** Reveals characters by elapsed time, so the speed does not depend on FPS. */
    private type (delta: number): void {
        const line = this.lines[this.index];
        if (!line) {
            return;
        }

        const full = I18n.t(line.text);
        if (this.revealed >= full.length) {
            return;
        }

        this.revealCarry += (delta * TYPEWRITER_CPS) / 1000;
        const target = Math.min(full.length, Math.floor(this.revealCarry));
        if (target > this.revealed) {
            this.revealed = target;
            this.panel.setLine(full.slice(0, target));
        }
    }

    private render (): void {
        const line = this.lines[this.index];
        if (!line) {
            return;
        }

        this.panel.show(I18n.t(line.speaker), I18n.t(line.text).slice(0, this.revealed));
    }
}

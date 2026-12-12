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
 * advanced with E or Space. The panel itself is `DialoguePanel`.
 *
 * It announces itself with `opened` and `closed` on its own emitter. The scene
 * that owns it forwards those to the game, so this class never imports gameplay
 * code and gameplay never imports this class.
 */
export class DialogueBox {
    /** `opened` when the first line appears, `closed` after the last one. */
    readonly events = new Phaser.Events.EventEmitter();

    private readonly scene: Phaser.Scene;
    private readonly panel: DialoguePanel;
    private readonly advanceKeys: Phaser.Input.Keyboard.Key[] = [];
    private lines: DialogueLine[] = [];
    private index = 0;
    private revealed = 0;
    private revealCarry = 0;
    private openedAt = -1;
    /** Owned here, not read from the panel: the panel is gone at scene shutdown. */
    private open = false;

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        this.panel = new DialoguePanel(scene);

        const keyboard = scene.input.keyboard;
        if (keyboard) {
            this.advanceKeys.push(
                keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
                keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
            );
        }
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
        // The key press that opens the box must not advance it in the same
        // frame, so advance input is ignored on the frame the box opened.
        this.openedAt = this.scene.time.now;
        this.showLine();
        this.events.emit('opened');
    }

    /** Called every frame by the owning scene. `delta` keeps typing FPS-independent. */
    update (time: number, delta: number): void {
        if (!this.isOpen()) {
            return;
        }

        if (time !== this.openedAt && this.advancePressed()) {
            this.advance();
            return;
        }

        this.type(delta);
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

    /** Reads both keys every frame, so neither keeps a stale press pending. */
    private advancePressed (): boolean {
        let pressed = false;
        for (const key of this.advanceKeys) {
            if (Phaser.Input.Keyboard.JustDown(key)) {
                pressed = true;
            }
        }

        return pressed;
    }

    /** While typing, the first press shows the whole line; after that it goes on. */
    private advance (): void {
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

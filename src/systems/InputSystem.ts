import Phaser from 'phaser';
import { Controls } from './Controls';
import type { ControlAction } from './Controls';

type BoundKeys = Record<ControlAction, Phaser.Input.Keyboard.Key>;

/**
 * Reads all game keyboard input in one place. Keys are captured by Phaser, so
 * the arrows and Space do not scroll the page.
 */
export class InputSystem {
    /** Movement and attack are ignored while this is false (dialogue, menus). */
    enabled = true;

    private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    private readonly keyboard: Phaser.Input.Keyboard.KeyboardPlugin;
    /** The player's keys (Controls); rebuilt when a key is changed in Settings. */
    private bound!: BoundKeys;
    private readonly pauseKey: Phaser.Input.Keyboard.Key;
    private readonly skipKey: Phaser.Input.Keyboard.Key;
    private readonly move = new Phaser.Math.Vector2();
    /** Set while the Space that closed a dialogue is still held (see below). */
    private attackBlocked = false;
    /** A left click arrived since the last swordPressed() (phase 6). */
    private swordQueued = false;

    constructor (scene: Phaser.Scene) {
        const keyboard = scene.input.keyboard;
        if (!keyboard) {
            throw new Error('InputSystem requires keyboard input');
        }

        this.keyboard = keyboard;
        this.cursors = keyboard.createCursorKeys();
        this.pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.skipKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.bindKeys();
        const rebind = (): void => this.bindKeys();
        Controls.events.on('changed', rebind);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => Controls.events.off('changed', rebind));
        // The scene's input plugin drops its listeners at shutdown.
        scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
                this.swordQueued = true;
            }
        });
    }

    private bindKeys (): void {
        const keys = {} as BoundKeys;
        for (const action of ['up', 'down', 'left', 'right', 'dash', 'attack', 'interact', 'map'] as const) {
            keys[action] = this.keyboard.addKey(Controls.code(action));
        }
        this.bound = keys;
    }

    /** The left mouse button went down since the last call: swing the sword. */
    swordPressed (): boolean {
        const queued = this.swordQueued;
        this.swordQueued = false;
        return queued && this.enabled;
    }

    /**
     * Current movement direction. Its length is 0 or 1, so diagonals are not
     * faster. The vector is reused, so read it before calling this again.
     */
    getMove (): Phaser.Math.Vector2 {
        if (!this.enabled) {
            return this.move.set(0, 0);
        }

        const b = this.bound;
        const left = this.cursors.left.isDown || b.left.isDown;
        const right = this.cursors.right.isDown || b.right.isDown;
        const up = this.cursors.up.isDown || b.up.isDown;
        const down = this.cursors.down.isDown || b.down.isDown;

        this.move.set(
            (right ? 1 : 0) - (left ? 1 : 0),
            (down ? 1 : 0) - (up ? 1 : 0)
        );

        if (this.move.lengthSq() > 1) {
            this.move.normalize();
        }

        return this.move;
    }

    attackHeld (): boolean {
        if (!this.enabled) {
            return false;
        }

        if (this.attackBlocked) {
            // Still the same press: wait for the release before attacking.
            if (this.bound.attack.isDown) {
                return false;
            }
            this.attackBlocked = false;
        }

        return this.bound.attack.isDown;
    }

    /**
     * Called when a dialogue closes. Input comes back on the very frame the
     * closing press is still down, so that press would also fire a bolt. The
     * block lifts by itself on the next Space release; a held key is the whole
     * state, so no timer is needed and no release can be missed.
     */
    blockAttackUntilRelease (): void {
        this.attackBlocked = this.bound.attack.isDown;
    }

    /** Space went down this frame. Used to advance dialogue, not to attack. */
    attackPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.bound.attack);
    }

    interactPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.bound.interact);
    }

    /** E is down right now: holding it activates a star point. */
    interactHeld (): boolean {
        return this.enabled && this.bound.interact.isDown;
    }

    /** Shift went down this frame: dash (phase 5). */
    dashPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.bound.dash) && this.enabled;
    }

    /** The full kingdom map key went down this frame (phase 6). */
    mapPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.bound.map);
    }

    /** Enter went down this frame: skips the training ground. */
    skipPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.skipKey);
    }

    pausePressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.pauseKey);
    }
}

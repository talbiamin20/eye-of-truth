import Phaser from 'phaser';

type WasdKeys = {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
};

/**
 * Reads all game keyboard input in one place. Keys are captured by Phaser, so
 * the arrows and Space do not scroll the page.
 */
export class InputSystem {
    /** Movement and attack are ignored while this is false (dialogue, menus). */
    enabled = true;

    private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    private readonly wasd: WasdKeys;
    private readonly interactKey: Phaser.Input.Keyboard.Key;
    private readonly pauseKey: Phaser.Input.Keyboard.Key;
    private readonly dashKey: Phaser.Input.Keyboard.Key;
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

        this.cursors = keyboard.createCursorKeys();
        this.wasd = keyboard.addKeys('W,A,S,D') as WasdKeys;
        this.interactKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
        this.pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.dashKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        // The scene's input plugin drops its listeners at shutdown.
        scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
                this.swordQueued = true;
            }
        });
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

        const left = this.cursors.left.isDown || this.wasd.A.isDown;
        const right = this.cursors.right.isDown || this.wasd.D.isDown;
        const up = this.cursors.up.isDown || this.wasd.W.isDown;
        const down = this.cursors.down.isDown || this.wasd.S.isDown;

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
            if (this.cursors.space.isDown) {
                return false;
            }
            this.attackBlocked = false;
        }

        return this.cursors.space.isDown;
    }

    /**
     * Called when a dialogue closes. Input comes back on the very frame the
     * closing press is still down, so that press would also fire a bolt. The
     * block lifts by itself on the next Space release; a held key is the whole
     * state, so no timer is needed and no release can be missed.
     */
    blockAttackUntilRelease (): void {
        this.attackBlocked = this.cursors.space.isDown;
    }

    /** Space went down this frame. Used to advance dialogue, not to attack. */
    attackPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.cursors.space);
    }

    interactPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.interactKey);
    }

    /** E is down right now: holding it activates a star point. */
    interactHeld (): boolean {
        return this.enabled && this.interactKey.isDown;
    }

    /** Shift went down this frame: dash (phase 5). */
    dashPressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.dashKey) && this.enabled;
    }

    pausePressed (): boolean {
        return Phaser.Input.Keyboard.JustDown(this.pauseKey);
    }
}

import Phaser from 'phaser';
import type { InputSystem } from './InputSystem';

/**
 * Temporary death flow (Task 2.7), until the real Death screen exists. On
 * `player-died` the king's input is locked (the UI shows "DEAD"); a fresh E
 * press then restarts the Stage with the same stage id. The restart rebuilds
 * the whole stage, so hearts, the key, the gate and the hero all start over.
 *
 * Healing (debug `H`) cancels the wait, so the debug tools still work.
 */
export class DeathRestart {
    private readonly scene: Phaser.Scene;
    private readonly input: InputSystem;
    private readonly stageId: string;
    private dead = false;
    private restarting = false;

    private readonly onPlayerDied = (): void => {
        this.dead = true;
        this.input.enabled = false;
    };

    private readonly onHeartsChanged = (current: number): void => {
        if (this.dead && current > 0) {
            this.dead = false;
            this.input.enabled = true;
        }
    };

    constructor (scene: Phaser.Scene, input: InputSystem, stageId: string) {
        this.scene = scene;
        this.input = input;
        this.stageId = stageId;

        scene.events.on('player-died', this.onPlayerDied);
        scene.events.on('hearts-changed', this.onHeartsChanged);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('player-died', this.onPlayerDied);
            scene.events.off('hearts-changed', this.onHeartsChanged);
        });
    }

    /**
     * Called every frame by StageScene. Returns true while the king is down,
     * so the scene skips the rest of its frame (no talking, no bolts).
     */
    update (): boolean {
        if (!this.dead) {
            return false;
        }

        if (!this.restarting && this.input.interactPressed()) {
            this.restarting = true;
            this.scene.scene.restart({ stageId: this.stageId });
        }

        return true;
    }
}

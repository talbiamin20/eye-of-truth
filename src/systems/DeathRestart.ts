import Phaser from 'phaser';
import { DEATH_SCREEN_DELAY_MS } from '../config';
import type { InputSystem } from './InputSystem';

/**
 * The death flow. On `player-died` the king's input is locked; after
 * DEATH_SCREEN_DELAY_MS the Stage and its UI pause and the Death screen opens
 * over them (Retry stage / Quit to title). Retry restarts the Stage with the
 * same stage id, which rebuilds hearts, the key, the gate and the hero.
 *
 * Healing (debug `H`) before the screen opens cancels it, so the debug tools
 * still work.
 */
export class DeathRestart {
    private readonly scene: Phaser.Scene;
    private readonly input: InputSystem;
    private readonly stageId: string;
    private dead = false;
    private screenTimer: Phaser.Time.TimerEvent | null = null;

    private readonly onPlayerDied = (): void => {
        this.dead = true;
        this.input.enabled = false;
        this.screenTimer = this.scene.time.delayedCall(DEATH_SCREEN_DELAY_MS, () => this.openScreen());
    };

    private readonly onHeartsChanged = (current: number): void => {
        if (this.dead && current > 0) {
            this.dead = false;
            this.input.enabled = true;
            this.screenTimer?.remove();
            this.screenTimer = null;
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
        return this.dead;
    }

    private openScreen (): void {
        this.screenTimer = null;
        this.scene.scene.pause();
        this.scene.scene.pause('UI');
        this.scene.scene.launch('Death', { stageId: this.stageId });
    }
}

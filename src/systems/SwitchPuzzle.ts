import Phaser from 'phaser';
import { SWITCH_STEP_RANGE, SWITCH_WRONG_MS, TILE_SIZE } from '../config';
import { Switch } from '../entities/Switch';
import type { StageSwitches } from './StageLoader';

/**
 * The floor-switch puzzle of a stage (GAME_DESIGN section 7, stage 4). The
 * king steps on the switches; the right order is the `order` list of the stage
 * data, never code. A wrong step flashes every switch red and resets them; the
 * last right step announces `switches-solved` (StageInteractions opens the
 * gate). A wrong step announces `switch-wrong`, a right one `switch-pressed`.
 */
export class SwitchPuzzle {
    private readonly scene: Phaser.Scene;
    private readonly switches: Switch[];
    private readonly order: readonly string[];
    private progress = 0;
    private solved = false;
    /** The switch under the king's feet, so standing still presses only once. */
    private standingOn: Switch | null = null;
    /** Set while the red flash plays; steps are ignored until it ends. */
    private wrongUntil = 0;

    constructor (scene: Phaser.Scene, data: StageSwitches) {
        this.scene = scene;
        this.order = data.order;
        this.switches = data.positions.map((entry) => new Switch(
            scene,
            entry.id,
            entry.x * TILE_SIZE + TILE_SIZE / 2,
            entry.y * TILE_SIZE + TILE_SIZE / 2
        ));
    }

    /** Called every frame by StageInteractions with the king's feet position. */
    update (kingX: number, kingY: number): void {
        if (this.solved) {
            return;
        }

        const now = this.scene.time.now;
        if (this.wrongUntil > 0 && now >= this.wrongUntil) {
            this.wrongUntil = 0;
            this.switches.forEach((item) => item.clearWrong());
        }

        const under = this.switches.find((item) =>
            Phaser.Math.Distance.Between(kingX, kingY, item.x, item.y) <= SWITCH_STEP_RANGE) ?? null;
        if (under === this.standingOn) {
            return;
        }

        this.standingOn = under;
        if (under && this.wrongUntil === 0) {
            this.step(under);
        }
    }

    private step (pressed: Switch): void {
        // A switch that is already lit does nothing when stepped on again.
        if (this.order.indexOf(pressed.id) < this.progress) {
            return;
        }

        if (this.order[this.progress] !== pressed.id) {
            this.fail();
            return;
        }

        pressed.setLit(true);
        this.progress += 1;
        this.scene.events.emit('switch-pressed');

        if (this.progress >= this.order.length) {
            this.solved = true;
            this.scene.events.emit('switches-solved');
        }
    }

    private fail (): void {
        this.progress = 0;
        this.wrongUntil = this.scene.time.now + SWITCH_WRONG_MS;
        this.switches.forEach((item) => item.showWrong());
        this.scene.events.emit('switch-wrong');
    }
}

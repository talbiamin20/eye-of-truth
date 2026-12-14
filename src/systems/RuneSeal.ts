import Phaser from 'phaser';
import { SEAL_HIT_RANGE, SEAL_SHOW_STEP_MS, SEAL_WRONG_SPAWNS, TILE_SIZE } from '../config';
import type { SoulBoltPool } from '../entities/SoulBolt';
import type { StageSeal } from './StageLoader';
import type { WaveDirector } from './WaveDirector';

type SealState = 'idle' | 'showing' | 'input' | 'solved';

const DIM = 0x6a5a8a;
const LIT = 0xffe08a;
const DONE = 0x7dff9a;
const WRONG = 0xff4a4a;
const WRONG_PAUSE_MS = 1300;

/**
 * The rune seal on the gate (stage data `seal`). Touching the gate with the key
 * asks for it (`seal-requested`): the runes light up in a random order, then
 * the king shoots them in that order. A wrong rune summons flame imps and the
 * order plays again. Solved: `seal-solved`, and the gate opens.
 */
export class RuneSeal {
    private readonly scene: Phaser.Scene;
    private readonly bolts: SoulBoltPool;
    private readonly waves: WaveDirector;
    private readonly runes: Phaser.GameObjects.Image[];
    private readonly length: number;
    private state: SealState = 'idle';
    private order: number[] = [];
    private progress = 0;

    constructor (scene: Phaser.Scene, seal: StageSeal, bolts: SoulBoltPool, waves: WaveDirector) {
        this.scene = scene;
        this.bolts = bolts;
        this.waves = waves;
        this.length = seal.length;
        this.runes = seal.runes.map((r) => scene.add.image(r.x * TILE_SIZE + TILE_SIZE / 2, r.y * TILE_SIZE + TILE_SIZE / 2, 'rune')
            .setTint(DIM).setDepth(r.y * TILE_SIZE));
        this.runes.forEach((rune, i) => scene.tweens.add({
            targets: rune, y: rune.y - 2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 150
        }));

        const request = (): void => this.begin();
        scene.events.on('seal-requested', request);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off('seal-requested', request));
    }

    get solved (): boolean {
        return this.state === 'solved';
    }

    update (): void {
        if (this.state !== 'input') {
            return;
        }
        this.bolts.forEachActive((bolt) => {
            const hit = this.runes.findIndex((rune) => Phaser.Math.Distance.Between(bolt.x, bolt.y, rune.x, rune.y) < SEAL_HIT_RANGE);
            if (hit >= 0 && this.state === 'input') {
                this.bolts.recycle(bolt);
                this.onRuneHit(hit);
            }
        });
    }

    private begin (): void {
        if (this.state !== 'idle') {
            return;
        }
        this.order = Phaser.Utils.Array.Shuffle(this.runes.map((_, i) => i)).slice(0, this.length);
        this.scene.events.emit('hud-message', 'ui.seal', 4200);
        this.showOrder();
    }

    private showOrder (): void {
        this.state = 'showing';
        this.progress = 0;
        this.runes.forEach((rune) => rune.setTint(DIM).setScale(1));
        this.order.forEach((index, step) => {
            this.scene.time.delayedCall(600 + step * SEAL_SHOW_STEP_MS, () => this.flash(index));
        });
        this.scene.time.delayedCall(600 + this.order.length * SEAL_SHOW_STEP_MS, () => {
            this.state = 'input';
        });
    }

    private flash (index: number): void {
        const rune = this.runes[index];
        rune.setTint(LIT);
        this.scene.events.emit('switch-pressed');
        this.scene.tweens.add({ targets: rune, scale: { from: 1.8, to: 1 }, duration: SEAL_SHOW_STEP_MS * 0.8,
            onComplete: () => { if (this.state === 'showing') { rune.setTint(DIM); } } });
    }

    private onRuneHit (index: number): void {
        // A rune already lit green in this try ignores more hits: with extra
        // bolts per shot (Twin Shot) the second bolt of the same shot lands on
        // the same rune and must not count as a wrong rune.
        const step = this.order.indexOf(index);
        if (step >= 0 && step < this.progress) {
            return;
        }
        const rune = this.runes[index];
        if (index === this.order[this.progress]) {
            this.progress += 1;
            rune.setTint(DONE);
            this.scene.tweens.add({ targets: rune, scale: { from: 1.6, to: 1 }, duration: 200 });
            this.scene.events.emit('switch-pressed');
            if (this.progress === this.order.length) {
                this.state = 'solved';
                this.scene.events.emit('hud-message', 'ui.seal_open', 2000);
                this.scene.events.emit('seal-solved');
            }
            return;
        }

        this.state = 'showing';
        this.runes.forEach((r) => r.setTint(WRONG));
        this.scene.events.emit('switch-wrong');
        this.scene.events.emit('hud-message', 'ui.seal_wrong', 2400);
        for (let i = 0; i < SEAL_WRONG_SPAWNS; i++) {
            this.waves.spawnNear('flam');
        }
        this.scene.time.delayedCall(WRONG_PAUSE_MS, () => this.showOrder());
    }
}

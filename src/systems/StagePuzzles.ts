import type Phaser from 'phaser';
import type { King } from '../entities/King';
import type { SoulBoltPool } from '../entities/SoulBolt';
import { Thief } from '../entities/Thief';
import { RuneSeal } from './RuneSeal';
import type { StageData, StageWalls } from './StageLoader';
import type { WaveDirector } from './WaveDirector';

/**
 * The phase 5 puzzles a stage may name in its data: a thief with the key
 * (`thief`) and the rune seal on the gate (`seal`). Either may be absent.
 */
export class StagePuzzles {
    private readonly thief: Thief | null;
    private readonly seal: RuneSeal | null;
    private readonly king: King;

    constructor (scene: Phaser.Scene, data: StageData, king: King, walls: StageWalls, bolts: SoulBoltPool, waves: WaveDirector) {
        this.king = king;
        this.thief = data.thief ? new Thief(scene, data.thief, walls) : null;
        this.seal = data.seal ? new RuneSeal(scene, data.seal, bolts, waves) : null;
    }

    update (delta: number): void {
        this.thief?.update(delta, this.king.x, this.king.y);
        this.seal?.update();
    }
}

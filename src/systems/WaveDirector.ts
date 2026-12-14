import Phaser from 'phaser';
import {
    ENEMY_SPAWN_MAX_DIST,
    ENEMY_SPAWN_MIN_DIST,
    ENEMY_SPAWN_WARN_MS,
    TILE_SIZE,
    WAVE_BREAK_MS,
    WAVE_SPAWN_GAP_MS
} from '../config';
import { getEnemy } from '../data/enemies';
import type { King } from '../entities/King';
import { Debug } from './Debug';
import type { EnemyPool } from './EnemyPool';
import type { StageEncounter, StageWall, StageWalls } from './StageLoader';

const SPAWN_TRIES = 16;

/**
 * Runs the stage's encounters (stage data `encounters`): waits for the trigger,
 * then sends the waves one by one. A wave ends when all its enemies are out and
 * no enemy is alive. It announces `encounter-started`, `wave-started` (n, total),
 * `wave-cleared` and `encounter-cleared` (id) on the Stage scene.
 */
export class WaveDirector {
    private readonly scene: Phaser.Scene;
    private readonly enemies: EnemyPool;
    private readonly king: King;
    private readonly walls: StageWalls;
    private readonly waiting: StageEncounter[];
    private current: StageEncounter | null = null;
    private waveIndex = 0;
    private queue: string[] = [];
    private spawnMs = 0;
    private pendingSpawns = 0;
    private breakMs = 0;

    constructor (scene: Phaser.Scene, encounters: StageEncounter[], enemies: EnemyPool, king: King, walls: StageWalls) {
        this.scene = scene;
        this.enemies = enemies;
        this.king = king;
        this.walls = walls;
        this.waiting = [...encounters];

        for (const encounter of encounters) {
            if (encounter.on) {
                const start = (): void => {
                    scene.time.delayedCall(encounter.delayMs ?? 0, () => this.begin(encounter));
                };
                scene.events.once(encounter.on, start);
                scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(encounter.on as string, start));
            }
        }
        // A dead king ends the encounter; the stage restart builds a new one.
        scene.events.once('player-died', () => { this.current = null; });
        Debug.addHotkey('N', 'kill enemies', () => enemies.killAll());
    }

    get busy (): boolean {
        return this.current !== null;
    }

    update (delta: number): void {
        this.checkZones();
        const encounter = this.current;
        if (!encounter) {
            return;
        }

        if (this.breakMs > 0) {
            this.breakMs -= delta;
            if (this.breakMs <= 0) {
                this.startWave();
            }
            return;
        }

        this.spawnMs -= delta;
        if (this.queue.length > 0 && this.spawnMs <= 0) {
            this.spawnMs = WAVE_SPAWN_GAP_MS;
            this.spawnNear(this.queue.shift() as string, encounter.area);
        }

        if (this.queue.length === 0 && this.pendingSpawns === 0 && this.enemies.countAlive() === 0) {
            this.finishWave(encounter);
        }
    }

    /**
     * Puts one enemy at a free spot near the king inside `area` (tiles), after
     * a short dust warning. Also used by the rune seal's punishment.
     */
    spawnNear (enemyId: string, area: StageWall): void {
        const def = getEnemy(enemyId);
        const spot = this.findSpot(area);
        this.pendingSpawns += 1;
        this.scene.events.emit('spawn-warning', spot.x, spot.y);
        this.scene.time.delayedCall(ENEMY_SPAWN_WARN_MS, () => {
            this.pendingSpawns -= 1;
            const enemy = this.enemies.spawn(def, spot.x, spot.y);
            if (enemy) {
                this.scene.events.emit('enemy-spawned', spot.x, spot.y, def);
            }
        });
    }

    private checkZones (): void {
        if (this.current) {
            return;
        }
        const tx = this.king.x / TILE_SIZE;
        const ty = this.king.y / TILE_SIZE;
        const hit = this.waiting.find((e) => e.zone && tx >= e.zone.x && tx < e.zone.x + e.zone.w &&
            ty >= e.zone.y && ty < e.zone.y + e.zone.h);
        if (hit) {
            this.begin(hit);
        }
    }

    private begin (encounter: StageEncounter): void {
        const index = this.waiting.indexOf(encounter);
        if (index < 0 || this.current) {
            return;
        }
        this.waiting.splice(index, 1);
        this.current = encounter;
        this.waveIndex = 0;
        this.scene.events.emit('encounter-started', encounter.id);
        if (encounter.startText) {
            this.scene.events.emit('hud-message', encounter.startText, WAVE_BREAK_MS + 1200);
        }
        this.startWave();
    }

    private startWave (): void {
        const encounter = this.current as StageEncounter;
        const wave = encounter.waves[this.waveIndex];
        this.queue = Phaser.Utils.Array.Shuffle(wave.spawns.flatMap((entry) => Array(entry.count).fill(entry.enemy) as string[]));
        this.spawnMs = 0;
        this.scene.events.emit('wave-started', this.waveIndex + 1, encounter.waves.length);
    }

    private finishWave (encounter: StageEncounter): void {
        this.waveIndex += 1;
        if (this.waveIndex < encounter.waves.length) {
            this.breakMs = WAVE_BREAK_MS;
            this.scene.events.emit('wave-cleared');
            return;
        }

        this.current = null;
        if (encounter.clearText) {
            this.scene.events.emit('hud-message', encounter.clearText, WAVE_BREAK_MS + 800);
        }
        this.scene.events.emit('encounter-cleared', encounter.id);
    }

    private findSpot (area: StageWall): Phaser.Math.Vector2 {
        const spot = new Phaser.Math.Vector2();
        const left = area.x * TILE_SIZE;
        const top = area.y * TILE_SIZE;
        for (let i = 0; i < SPAWN_TRIES; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Phaser.Math.Between(ENEMY_SPAWN_MIN_DIST, ENEMY_SPAWN_MAX_DIST);
            spot.set(this.king.x + Math.cos(angle) * dist, this.king.y + Math.sin(angle) * dist);
            const inside = spot.x > left + 4 && spot.x < left + area.w * TILE_SIZE - 4 &&
                spot.y > top + 4 && spot.y < top + area.h * TILE_SIZE - 4;
            if (inside && this.scene.physics.world.bounds.contains(spot.x, spot.y) && this.isFree(spot.x, spot.y)) {
                return spot;
            }
        }
        // Nothing free nearby: the middle of the area.
        return spot.set(left + (area.w * TILE_SIZE) / 2, top + (area.h * TILE_SIZE) / 2);
    }

    /** No wall tile at the enemy's feet or just above them. */
    private isFree (x: number, y: number): boolean {
        if (!(this.walls instanceof Phaser.Tilemaps.TilemapLayer)) {
            return true;
        }
        const feet = this.walls.getTileAtWorldXY(x, y);
        const head = this.walls.getTileAtWorldXY(x, y - 8);
        return !feet?.collides && !head?.collides;
    }
}

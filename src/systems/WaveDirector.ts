import Phaser from 'phaser';
import {
    ENEMY_LOST_DIST,
    ENEMY_SPAWN_WARN_MS,
    TILE_SIZE,
    WAVE_BREAK_MS,
    WAVE_SPAWN_GAP_MS
} from '../config';
import { getEnemy } from '../data/enemies';
import type { King } from '../entities/King';
import { Debug } from './Debug';
import type { EnemyPool } from './EnemyPool';
import { SpawnFinder } from './SpawnFinder';
import type { StageEncounter, StageWall, StageWalls } from './StageLoader';

/** For spawns that belong to no encounter (the rune seal's imps). */
const ANYWHERE: StageWall = { x: 0, y: 0, w: 999, h: 999 };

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
    private readonly spots: SpawnFinder;
    private rescueMs = 1000;
    private readonly waiting: StageEncounter[];
    private current: StageEncounter | null = null;
    private waveIndex = 0;
    private queue: string[] = [];
    private spawnMs = 0;
    private pendingSpawns = 0;
    private breakMs = 0;
    private ended = false;

    constructor (scene: Phaser.Scene, encounters: StageEncounter[], enemies: EnemyPool, king: King, walls: StageWalls) {
        this.scene = scene;
        this.enemies = enemies;
        this.king = king;
        this.spots = new SpawnFinder(walls);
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
        // The scene's emitter outlives this object (restart, training -> stage 1),
        // so both listeners go at shutdown: an old one would end a dead pool.
        const onPlayerDied = (): void => { this.current = null; };
        const onHeroDefeated = (): void => this.endAll();
        scene.events.once('player-died', onPlayerDied);
        scene.events.once('hero-defeated', onHeroDefeated);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('player-died', onPlayerDied);
            scene.events.off('hero-defeated', onHeroDefeated);
        });
        Debug.addHotkey('N', 'kill enemies', () => enemies.killAll());
    }

    get busy (): boolean {
        return this.current !== null;
    }

    update (delta: number): void {
        this.checkZones();
        this.rescueLost(delta);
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
    spawnNear (enemyId: string, area: StageWall = ANYWHERE): void {
        const found = this.spots.find(this.king.x, this.king.y, area);
        this.spawnAt(enemyId, found.x, found.y);
    }

    /** A warning puff at (x, y), then the enemy appears there (a mini-boss's summon too). */
    spawnAt (enemyId: string, x: number, y: number): void {
        const def = getEnemy(enemyId);
        this.pendingSpawns += 1;
        this.scene.events.emit('spawn-warning', x, y);
        this.scene.time.delayedCall(ENEMY_SPAWN_WARN_MS, () => {
            this.pendingSpawns -= 1;
            if (this.ended) {
                return;
            }
            const enemy = this.enemies.spawn(def, x, y);
            if (enemy) {
                this.scene.events.emit('enemy-spawned', x, y, def);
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

    /** The hero is beaten: no more waves, and whoever is left runs (coins dropped). */
    private endAll (): void {
        this.ended = true;
        this.waiting.length = 0;
        this.queue = [];
        this.current = null;
        this.enemies.killAll();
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
        this.scene.events.emit('wave-started', this.waveIndex + 1, encounter.waves.length, encounter.banner ?? null, encounter.quiet === true);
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
        // Also by name, so stage data can wait for one encounter (`encounter-cleared:mob`).
        this.scene.events.emit(`encounter-cleared:${encounter.id}`);
    }

    /** Every second: an enemy stuck on a wall or far away is brought back near the king. */
    private rescueLost (delta: number): void {
        this.rescueMs -= delta;
        if (this.rescueMs > 0) {
            return;
        }
        this.rescueMs = 1000;
        const area = this.current?.area ?? ANYWHERE;
        this.enemies.forEachAlive((enemy) => {
            if (enemy.stuck || Phaser.Math.Distance.Between(enemy.x, enemy.y, this.king.x, this.king.y) > ENEMY_LOST_DIST) {
                const spot = this.spots.find(this.king.x, this.king.y, area);
                this.scene.events.emit('spawn-warning', spot.x, spot.y);
                enemy.teleport(spot.x, spot.y);
            }
        });
    }
}

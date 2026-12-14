import Phaser from 'phaser';
import { ENEMY_POOL_SIZE } from '../config';
import type { EnemyDef } from '../data/enemies';
import { Enemy } from '../entities/Enemy';
import type { King } from '../entities/King';
import { FlowField } from './FlowField';
import type { StageWalls } from './StageLoader';

/**
 * Every wave enemy of a stage, made once. Spawning and dying only enable and
 * disable members, so nothing is created while playing. The pool also owns the
 * touches: enemies against walls, each other, and the king.
 */
export class EnemyPool {
    readonly group: Phaser.Physics.Arcade.Group;
    private readonly king: King;
    private readonly flow: FlowField;

    constructor (scene: Phaser.Scene, king: King, walls: StageWalls, blockers: Phaser.GameObjects.GameObject[]) {
        this.king = king;
        this.flow = new FlowField(walls);
        this.group = scene.physics.add.group({ classType: Enemy, maxSize: ENEMY_POOL_SIZE, runChildUpdate: false });
        for (let i = 0; i < ENEMY_POOL_SIZE; i++) {
            const enemy = new Enemy(scene);
            this.group.add(enemy);
            // The group's add applies its defaults; park again afterwards.
            enemy.park();
        }

        scene.physics.add.collider(this.group, walls);
        for (const blocker of blockers) {
            scene.physics.add.collider(this.group, blocker);
        }
        scene.physics.add.collider(this.group, this.group);

        // A single sprite against a group: Phaser may swap the arguments
        // (AGENTS.md trap 1), so ask the group which side is the enemy.
        scene.physics.add.overlap(king, this.group, (a, b) => {
            const enemy = this.enemyFrom(a, b);
            if (enemy?.alive && enemy.def && enemy.def.damage > 0) {
                king.takeDamage(enemy.def.damage);
            }
        });
    }

    /** Puts a free member in play; null when every member is busy. */
    spawn (def: EnemyDef, x: number, y: number): Enemy | null {
        const enemy = this.members().find((member) => !member.active) ?? null;
        enemy?.spawn(def, x, y);
        return enemy;
    }

    update (delta: number): void {
        const { x, y } = this.king;
        this.flow.update(delta, x, y);
        for (const enemy of this.members()) {
            if (enemy.alive) {
                const step = this.flow.next(enemy.x, enemy.y, x, y);
                enemy.tick(delta, x, y, step.x, step.y);
            }
        }
    }

    /** The closest living enemy within `range` of a point, or null. */
    nearest (x: number, y: number, range: number): Enemy | null {
        let best: Enemy | null = null;
        let bestSq = range * range;
        for (const enemy of this.members()) {
            if (!enemy.alive) {
                continue;
            }
            const dSq = Phaser.Math.Distance.Squared(x, y, enemy.x, enemy.y - 6);
            if (dSq < bestSq) {
                best = enemy;
                bestSq = dSq;
            }
        }
        return best;
    }

    /**
     * The closest living enemy within `range` whose direction from (x, y) is
     * inside the cone round `dir` (a unit vector; `minCos` = cos of the half angle).
     */
    bestInCone (x: number, y: number, dir: Phaser.Math.Vector2, range: number, minCos: number): Enemy | null {
        let best: Enemy | null = null;
        let bestSq = range * range;
        for (const enemy of this.members()) {
            if (!enemy.alive) {
                continue;
            }
            const dx = enemy.x - x;
            const dy = enemy.y - 6 - y;
            const dSq = dx * dx + dy * dy;
            const d = Math.sqrt(dSq) || 1;
            if (dSq < bestSq && (dx * dir.x + dy * dir.y) / d >= minCos) {
                best = enemy;
                bestSq = dSq;
            }
        }
        return best;
    }

    forEachAlive (callback: (enemy: Enemy) => void): void {
        for (const enemy of this.members()) {
            if (enemy.alive) {
                callback(enemy);
            }
        }
    }

    countAlive (): number {
        return this.members().filter((enemy) => enemy.alive).length;
    }

    /** Debug and cleanup: every enemy leaves play without coins. */
    clear (): void {
        this.members().forEach((enemy) => enemy.park());
    }

    /** Debug `N`: every living enemy dies as if hit, coins and all. */
    killAll (): void {
        this.members().forEach((enemy) => enemy.hit(9999, enemy.x, enemy.y));
    }

    enemyFrom (a: unknown, b: unknown): Enemy | null {
        if (this.group.contains(a as Phaser.GameObjects.GameObject)) {
            return a as Enemy;
        }
        if (this.group.contains(b as Phaser.GameObjects.GameObject)) {
            return b as Enemy;
        }
        return null;
    }

    private members (): Enemy[] {
        // The group holds only Enemy members (made in the constructor).
        return this.group.getChildren() as Enemy[];
    }
}

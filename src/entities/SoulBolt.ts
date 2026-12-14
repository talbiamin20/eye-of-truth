import Phaser from 'phaser';
import { BOLT_DAMAGE, BOLT_LIFETIME_MS, BOLT_POOL_SIZE, BOLT_SPEED, MULTISHOT_SPREAD_DEG } from '../config';
import type { RunStats } from '../systems/RunStats';
import type { StageWalls } from '../systems/StageLoader';

/** A bolt is an Arcade image. Every member is made once, before play starts. */
export type Bolt = Phaser.Physics.Arcade.Image;

/** Exactly what Phaser hands to a physics callback (see ArcadePhysicsCallback). */
export type CollisionObject =
    | Phaser.Physics.Arcade.Body
    | Phaser.Physics.Arcade.StaticBody
    | Phaser.Tilemaps.Tile
    | Phaser.Types.Physics.Arcade.GameObjectWithBody;

/**
 * Fixed-size soul-bolt pool. Firing and recycling only enable or disable
 * existing members, so no Game Objects are created while playing.
 */
export class SoulBoltPool {
    readonly group: Phaser.Physics.Arcade.Group;

    private readonly expiry = new WeakMap<Bolt, number>();
    /** Enemies a bolt may still fly through, and the ones it already hit. */
    private readonly pierceLeft = new WeakMap<Bolt, number>();
    private readonly struck = new WeakMap<Bolt, Set<object>>();
    private readonly stats: RunStats;
    private readonly aim = new Phaser.Math.Vector2();
    private lastFiredAt = Number.NEGATIVE_INFINITY;

    constructor (
        scene: Phaser.Scene,
        walls: StageWalls,
        blockers: Phaser.GameObjects.GameObject[],
        stats: RunStats
    ) {
        this.stats = stats;
        this.group = scene.physics.add.group({
            defaultKey: 'bolt',
            maxSize: BOLT_POOL_SIZE,
            allowGravity: false
        });

        // Make the whole pool up front, then park every member out of play.
        for (let i = 0; i < BOLT_POOL_SIZE; i++) {
            const bolt = this.group.create(0, 0, 'bolt') as Bolt;
            bolt.disableBody(true, true);
            this.struck.set(bolt, new Set());
        }

        // A closed gate stops bolts as well. One collider per target, because
        // Phaser swaps the callback arguments for a group against a single
        // object; the callback below finds the bolt by looking in the pool
        // instead of trusting the argument order. Against a Tiled walls layer
        // the bolt comes first and the other side is a Tile.
        for (const target of [walls, ...blockers]) {
            scene.physics.add.collider(this.group, target, (objectA, objectB) => {
                this.recycle(this.boltFrom(objectA, objectB));
            });
        }
    }

    /**
     * Which of two colliding objects is one of this pool's bolts. Public
     * because every collider and overlap on the pool needs it: Phaser swaps the
     * argument order when the other side is a single sprite.
     */
    boltFrom (objectA: CollisionObject, objectB: CollisionObject): Bolt {
        const isA = this.group.contains(objectA as Phaser.GameObjects.GameObject);
        return (isA ? objectA : objectB) as Bolt;
    }

    /**
     * Fires one shot along `aim` (a unit vector) if attack is held and the
     * interval passed: `boltsPerShot` bolts fanned around it. Returns false
     * when held but throttled or when every bolt is in flight.
     */
    fire (held: boolean, x: number, y: number, aim: Phaser.Math.Vector2, now: number): boolean {
        const stats = this.stats;
        if (!held || now - this.lastFiredAt < stats.boltIntervalMs) {
            return false;
        }

        this.lastFiredAt = now;
        const count = stats.boltsPerShot;
        const base = Math.atan2(aim.y, aim.x);
        const spread = Phaser.Math.DegToRad(MULTISHOT_SPREAD_DEG);
        let fired = false;
        for (let i = 0; i < count; i++) {
            const angle = base + (i - (count - 1) / 2) * spread;
            fired = this.launch(x, y, this.aim.setToPolar(angle, 1), now) || fired;
        }
        return fired;
    }

    /** Damage of one bolt with the current powers. */
    get damage (): number {
        return BOLT_DAMAGE + this.stats.bonusDamage;
    }

    /**
     * A bolt touched `target`. Returns true when it should hurt it (a bolt hurts
     * each target once); the bolt is spent unless it can still pierce.
     */
    strike (bolt: Bolt, target: object): boolean {
        const struck = this.struck.get(bolt);
        if (!bolt.active || !struck || struck.has(target)) {
            return false;
        }
        struck.add(target);
        const left = this.pierceLeft.get(bolt) ?? 0;
        if (left <= 0) {
            this.recycle(bolt);
        } else {
            this.pierceLeft.set(bolt, left - 1);
        }
        return true;
    }

    /** Calls back for every bolt in flight (the rune seal checks them). */
    forEachActive (callback: (bolt: Bolt) => void): void {
        for (const child of this.group.getChildren()) {
            if (child.active) {
                callback(child as Bolt);
            }
        }
    }

    private launch (x: number, y: number, direction: Phaser.Math.Vector2, now: number): boolean {
        const bolt = this.group.getFirstDead(false) as Bolt | null;
        if (!bolt) {
            return false;
        }
        bolt.enableBody(true, x, y, true, true);
        bolt.setScale(this.stats.boltScale);
        bolt.setVelocity(direction.x * BOLT_SPEED, direction.y * BOLT_SPEED);
        this.expiry.set(bolt, now + BOLT_LIFETIME_MS);
        this.pierceLeft.set(bolt, this.stats.pierce);
        this.struck.get(bolt)?.clear();
        return true;
    }

    /** Recycles bolts whose lifetime has ended. Called every frame. */
    update (now: number): void {
        for (const child of this.group.getChildren()) {
            const bolt = child as Bolt; // the group holds only bolts
            const expiresAt = this.expiry.get(bolt);
            if (bolt.active && expiresAt !== undefined && now >= expiresAt) {
                this.recycle(bolt);
            }
        }
    }

    /** Returns a bolt to the pool after a wall hit or its lifetime. */
    recycle (bolt: Bolt): void {
        this.expiry.delete(bolt);
        bolt.disableBody(true, true);
    }

    /** Live active count for the debug overlay. */
    countActive (): number {
        return this.group.countActive(true);
    }
}

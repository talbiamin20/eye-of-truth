import Phaser from 'phaser';
import { BOLT_INTERVAL_MS, BOLT_LIFETIME_MS, BOLT_POOL_SIZE, BOLT_SPEED } from '../config';

/** A bolt is an Arcade image. Every member is made once, before play starts. */
export type Bolt = Phaser.Physics.Arcade.Image;

/**
 * Fixed-size soul-bolt pool. Firing and recycling only enable or disable
 * existing members, so no Game Objects are created while playing.
 */
export class SoulBoltPool {
    readonly group: Phaser.Physics.Arcade.Group;

    private readonly expiry = new WeakMap<Bolt, number>();
    private lastFiredAt = Number.NEGATIVE_INFINITY;

    constructor (scene: Phaser.Scene, walls: Phaser.Physics.Arcade.StaticGroup) {
        this.group = scene.physics.add.group({
            defaultKey: 'bolt',
            maxSize: BOLT_POOL_SIZE,
            allowGravity: false
        });

        // Make the whole pool up front, then park every member out of play.
        for (let i = 0; i < BOLT_POOL_SIZE; i++) {
            const bolt = this.group.create(0, 0, 'bolt') as Bolt;
            bolt.disableBody(true, true);
        }

        // This group is the first collider object, so object1 is always a bolt.
        scene.physics.add.collider(this.group, walls, (object1) => {
            this.recycle(object1 as Bolt);
        });
    }

    /**
     * Fires one bolt along `facing` if attack is held and the interval passed.
     * Returns false when held but throttled or when every bolt is in flight.
     */
    fire (held: boolean, x: number, y: number, facing: Phaser.Math.Vector2, now: number): boolean {
        if (!held || now - this.lastFiredAt < BOLT_INTERVAL_MS) {
            return false;
        }

        const bolt = this.group.getFirstDead(false) as Bolt | null;
        if (!bolt) {
            return false;
        }

        this.lastFiredAt = now;
        bolt.enableBody(true, x, y, true, true);
        bolt.setVelocity(facing.x * BOLT_SPEED, facing.y * BOLT_SPEED);
        this.expiry.set(bolt, now + BOLT_LIFETIME_MS);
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

import Phaser from 'phaser';
import { ENEMY_PROJECTILE_DAMAGE, ENEMY_PROJECTILE_POOL_SIZE, ORB_TURN_RATE } from '../config';
import type { StageWalls } from '../systems/StageLoader';
import type { CollisionObject } from './SoulBolt';
import type { King } from './King';

type Shot = Phaser.Physics.Arcade.Image;

/** Per-member state, made once with the member and reused for every shot. */
type ShotState = {
    lifeMs: number;
    homing: boolean;
};

/** A small body in the middle of every shot, whatever its texture. */
const BODY_SIZE = 6;
/** The arrow image points up-right; shots are turned to their velocity. */
const TEXTURE_ANGLE: Record<string, number> = { arrow: Math.PI / 4 };

/**
 * Fixed-size pool of hero projectiles (arrows, shockwave embers, water orbs).
 * Every member is made once at stage start, so nothing is created while
 * playing. A member that hits a wall is recycled; one that touches the king
 * costs ENEMY_PROJECTILE_DAMAGE (the king's own invulnerability throttles it)
 * and is recycled. The pool empties itself when the hero falls or the king dies.
 */
export class EnemyProjectilePool {
    readonly group: Phaser.Physics.Arcade.Group;

    private readonly king: King;
    /** Parallel arrays: shots[i] uses states[i]. Arrays, so a frame allocates nothing. */
    private readonly shots: Shot[] = [];
    private readonly states: ShotState[] = [];

    private readonly onFightOver = (): void => this.clear();

    constructor (
        scene: Phaser.Scene,
        king: King,
        walls: StageWalls,
        blockers: Phaser.GameObjects.GameObject[]
    ) {
        this.king = king;
        this.group = scene.physics.add.group({ maxSize: ENEMY_PROJECTILE_POOL_SIZE, allowGravity: false });

        for (let i = 0; i < ENEMY_PROJECTILE_POOL_SIZE; i++) {
            const shot = this.group.create(0, 0, 'enemy_orb') as Shot;
            shot.disableBody(true, true);
            this.shots.push(shot);
            this.states.push({ lifeMs: 0, homing: false });
        }

        // One collider per target (Phaser 4 swaps the callback arguments for a
        // group against a single object), and the shot is found by asking the group.
        for (const target of [walls, ...blockers]) {
            scene.physics.add.collider(this.group, target, (a, b) => this.recycle(this.shotFrom(a, b)));
        }
        scene.physics.add.overlap(this.group, king, (a, b) => {
            this.recycle(this.shotFrom(a, b));
            king.takeDamage(ENEMY_PROJECTILE_DAMAGE);
        });

        scene.events.on('hero-defeated', this.onFightOver);
        scene.events.on('player-died', this.onFightOver);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('hero-defeated', this.onFightOver);
            scene.events.off('player-died', this.onFightOver);
        });
    }

    /** Fires one shot; does nothing when every member is in flight. */
    fire (x: number, y: number, vx: number, vy: number, lifetimeMs: number, textureKey: string, homing = false): void {
        const index = this.shots.findIndex((member) => !member.active);
        if (index < 0) {
            return;
        }
        const shot = this.shots[index];
        const state = this.states[index];

        shot.setTexture(textureKey);
        shot.enableBody(true, x, y, true, true);
        shot.body?.setSize(BODY_SIZE, BODY_SIZE, true);
        shot.setVelocity(vx, vy);
        shot.setRotation(Math.atan2(vy, vx) + (TEXTURE_ANGLE[textureKey] ?? 0));
        shot.setDepth(y);
        state.lifeMs = lifetimeMs;
        state.homing = homing;
    }

    /** Ages every shot and steers the homing ones. Called every frame. */
    update (delta: number): void {
        for (let i = 0; i < this.shots.length; i++) {
            const shot = this.shots[i];
            const state = this.states[i];
            if (!shot.active) {
                continue;
            }

            state.lifeMs -= delta;
            if (state.lifeMs <= 0) {
                this.recycle(shot);
                continue;
            }

            if (state.homing) {
                this.steer(shot, delta);
            }
            shot.setDepth(shot.y);
        }
    }

    /** Every shot back into the pool. */
    clear (): void {
        for (const shot of this.shots) {
            if (shot.active) {
                this.recycle(shot);
            }
        }
    }

    countActive (): number {
        return this.group.countActive(true);
    }

    /** Turns the velocity toward the king by at most ORB_TURN_RATE degrees a second. */
    private steer (shot: Shot, delta: number): void {
        const body = shot.body as Phaser.Physics.Arcade.Body | null;
        if (!body) {
            return;
        }

        const speed = body.velocity.length();
        const current = Math.atan2(body.velocity.y, body.velocity.x);
        const wanted = Math.atan2(this.king.y - shot.y, this.king.x - shot.x);
        const maxTurn = Phaser.Math.DegToRad(ORB_TURN_RATE) * (delta / 1000);
        const turn = Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(wanted - current), -maxTurn, maxTurn);
        const angle = current + turn;

        body.velocity.set(Math.cos(angle) * speed, Math.sin(angle) * speed);
    }

    private shotFrom (a: CollisionObject, b: CollisionObject): Shot {
        return (this.group.contains(a as Phaser.GameObjects.GameObject) ? a : b) as Shot;
    }

    private recycle (shot: Shot): void {
        shot.disableBody(true, true);
    }
}

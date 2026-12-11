import Phaser from 'phaser';
import { KING_SPEED } from '../config';
import type { InputSystem } from '../systems/InputSystem';

/**
 * The player. An Arcade sprite moved by velocity from the InputSystem, so
 * wall collision is handled by the physics step and diagonals stay single
 * speed (InputSystem returns a length-1 vector).
 */
export class King extends Phaser.Physics.Arcade.Sprite {
    /**
     * Unit vector of the last movement direction (down at spawn). Read-only
     * for callers: the bolt in Task 1.6 fires along this.
     */
    readonly facing = new Phaser.Math.Vector2(0, 1);

    private readonly inputSystem: InputSystem;

    constructor (scene: Phaser.Scene, x: number, y: number, input: InputSystem) {
        super(scene, x, y, 'king');
        this.inputSystem = input;

        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setCollideWorldBounds(true);
    }

    /** Called every frame by StageScene: velocity from the current input. */
    updateMovement (): void {
        const move = this.inputSystem.getMove();

        if (move.lengthSq() > 0) {
            // Copy: getMove returns a reused vector owned by InputSystem.
            this.facing.copy(move);
        }

        this.setVelocity(move.x * KING_SPEED, move.y * KING_SPEED);
    }
}

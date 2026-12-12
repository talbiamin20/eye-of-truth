import Phaser from 'phaser';
import { KEY_PICKUP_RANGE } from '../config';

/**
 * The stage key. It does not move and has no physics body: the king takes it by
 * walking close, and the pickup is announced with `key-collected` on the Stage
 * scene, so the gate (and later the HUD) never talk to the key directly.
 */
export class Key extends Phaser.GameObjects.Image {
    private collected = false;

    constructor (scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'key_icon');
        scene.add.existing(this);

        // On the floor, so the king walking below it is drawn in front.
        this.setDepth(this.y);
    }

    /** Called every frame by StageScene with the king's feet position. */
    update (kingX: number, kingY: number): void {
        if (this.collected) {
            return;
        }

        if (Phaser.Math.Distance.Between(kingX, kingY, this.x, this.y) > KEY_PICKUP_RANGE) {
            return;
        }

        this.collected = true;
        this.setVisible(false);
        this.scene.events.emit('key-collected');
    }
}

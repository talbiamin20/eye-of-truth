import Phaser from 'phaser';
import { HEAL_PICKUP_HEARTS, HEAL_PICKUP_RANGE, TILE_SIZE } from '../config';
import type { King } from '../entities/King';
import type { TilePoint } from './StageLoader';

const BOB_PIXELS = 2;
const BOB_MS = 700;

/**
 * Heart potions on the road (phase 6, `heals` in the stage data). The king
 * drinks one by walking over it, but only when he is missing a heart, so a
 * potion waits for when it is needed.
 */
export class HealPickups {
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly potions: Phaser.GameObjects.Image[];

    constructor (scene: Phaser.Scene, king: King, spots: TilePoint[]) {
        this.scene = scene;
        this.king = king;
        this.potions = spots.map((spot) => {
            const x = spot.x * TILE_SIZE + TILE_SIZE / 2;
            const y = spot.y * TILE_SIZE + TILE_SIZE / 2;
            const potion = scene.add.image(x, y, 'heart_potion').setDepth(y);
            scene.tweens.add({ targets: potion, y: y - BOB_PIXELS, duration: BOB_MS, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            return potion;
        });
    }

    update (): void {
        if (!this.king.wounded) {
            return;
        }
        for (const potion of this.potions) {
            if (potion.visible && Phaser.Math.Distance.Between(potion.x, potion.y, this.king.x, this.king.y - 4) < HEAL_PICKUP_RANGE) {
                potion.setVisible(false);
                this.scene.tweens.killTweensOf(potion);
                this.king.heal(HEAL_PICKUP_HEARTS);
                this.scene.events.emit('heal-picked', potion.x, potion.y);
            }
        }
    }
}

import Phaser from 'phaser';
import type { StageNpc } from '../systems/StageLoader';

/**
 * A character placed by the stage data. It does not move and has no physics
 * body: the king's interaction is a distance check, so no body is needed.
 */
export class Npc extends Phaser.GameObjects.Sprite {
    readonly npcId: string;
    /** Dialogue lines from the stage data; both fields are I18n keys. */
    readonly dialogue: StageNpc['dialogue'];

    constructor (scene: Phaser.Scene, x: number, y: number, data: StageNpc) {
        super(scene, x, y, 'npc');
        this.npcId = data.id;
        this.dialogue = data.dialogue;
        scene.add.existing(this);
    }
}

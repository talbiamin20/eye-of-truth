import Phaser from 'phaser';
import { characters, idleSheet } from '../data/characters';
import type { StageNpc } from '../systems/StageLoader';

/** Code-drawn stand-in for an NPC id that has no character sheet yet. */
const PLACEHOLDER_TEXTURE = 'npc';

/**
 * A character placed by the stage data. It does not move and has no physics
 * body: the king's interaction is a distance check, so no body is needed.
 */
export class Npc extends Phaser.GameObjects.Sprite {
    readonly npcId: string;
    /** Dialogue lines from the stage data; both fields are I18n keys. */
    readonly dialogue: StageNpc['dialogue'];
    /** What the NPC hands over after the chat, if anything. */
    readonly gives: string | null;

    constructor (scene: Phaser.Scene, x: number, y: number, data: StageNpc) {
        const character = characters[data.id];

        super(scene, x, y, character ? idleSheet(character.id) : PLACEHOLDER_TEXTURE);

        this.npcId = data.id;
        this.dialogue = data.dialogue;
        this.gives = data.gives ?? null;

        if (character) {
            this.setOrigin(character.origin.x, character.origin.y);
        }

        scene.add.existing(this);

        if (character) {
            // An NPC never turns: it stands on the down-facing idle frame.
            this.play(character.animations.idle.key);
        }

        // 2.5D sorting by the feet, the same rule as the king.
        this.setDepth(this.y);
    }
}

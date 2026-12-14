import Phaser from 'phaser';
import { INTERACT_RANGE, TILE_SIZE } from '../config';
import { Gate } from '../entities/Gate';
import { Key } from '../entities/Key';
import type { King } from '../entities/King';
import type { Npc } from '../entities/Npc';
import { Debug } from './Debug';
import type { InputSystem } from './InputSystem';
import type { StageData } from './StageLoader';
import { SwitchPuzzle } from './SwitchPuzzle';

/**
 * What the king can do to a stage besides walking and shooting: talk to an NPC,
 * take the key, open the gate. It owns the key, the gate and the one flag that
 * joins them (`hasKey`), so the scene stays a thin coordinator.
 *
 * `hasKey` is a field of this object, never a global. A Stage restart builds a
 * new instance, which is exactly what resets the key, the gate and the flag
 * together.
 *
 * Picking the key up only sets `hasKey` (and announces `key-collected`); the
 * gate opens on the king's touch, which announces `gate-opened` once.
 */
export class StageInteractions {
    /** The closed gate stops bolts too; the pool needs it as a collider target. */
    readonly blockers: Phaser.GameObjects.GameObject[] = [];

    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly input: InputSystem;
    private readonly npcs: Npc[];
    private key: Key | null;
    /** The stage has a key somewhere (on the floor, or carried by a thief). */
    private readonly expectsKey: boolean;
    /** The gate also needs the rune seal broken (phase 5). */
    private readonly sealed: boolean;
    private sealSolved = false;
    private readonly gate: Gate | null;
    private readonly puzzle: SwitchPuzzle | null;

    private hasKey = false;
    private hintTarget: Npc | null = null;
    /** The NPC whose chat is open; its item is handed over when the chat ends. */
    private talkingTo: Npc | null = null;
    private readonly givenItems = new Set<string>();

    /** Fired by the Key; the gate must not hear it directly any more. */
    private readonly onKeyCollected = (): void => {
        this.hasKey = true;
    };

    private readonly onDialogueFinished = (): void => {
        const item = this.talkingTo?.gives;
        this.talkingTo = null;
        if (item && !this.givenItems.has(item)) {
            this.givenItems.add(item);
            this.scene.events.emit('item-given', item);
        }
    };

    /** The thief was caught: the key drops where he stood. */
    private readonly onThiefCaught = (x: number, y: number): void => {
        this.key ??= new Key(this.scene, x, y);
    };

    private readonly onSealSolved = (): void => {
        this.sealSolved = true;
        this.gate?.open();
    };

    /** A stage with a switch puzzle opens its gate when the puzzle is solved. */
    private readonly onSwitchesSolved = (): void => {
        this.gate?.open();
    };

    constructor (
        scene: Phaser.Scene,
        data: StageData,
        king: King,
        input: InputSystem,
        npcs: Npc[]
    ) {
        this.scene = scene;
        this.king = king;
        this.input = input;
        this.npcs = npcs;

        this.expectsKey = Boolean(data.key || data.thief);
        this.sealed = Boolean(data.seal);
        // A thief carries the key; it only appears when he is caught.
        this.key = data.key && !data.thief
            ? new Key(
                scene,
                data.key.x * TILE_SIZE + TILE_SIZE / 2,
                data.key.y * TILE_SIZE + TILE_SIZE / 2
            )
            : null;

        this.gate = data.gate ? new Gate(scene, data.gate) : null;
        this.puzzle = data.switches ? new SwitchPuzzle(scene, data.switches) : null;
        if (this.gate) {
            this.blockers.push(this.gate);
            scene.physics.add.collider(king, this.gate, () => this.onGateTouched());
        }

        scene.events.on('key-collected', this.onKeyCollected);
        scene.events.on('switches-solved', this.onSwitchesSolved);
        scene.events.on('dialogue-finished', this.onDialogueFinished);
        scene.events.on('thief-caught', this.onThiefCaught);
        scene.events.on('seal-solved', this.onSealSolved);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());

        // Registered on every stage so the callback never points at an old one.
        Debug.addHotkey('G', 'open gate', () => this.debugOpenGate());
    }

    /** Called every frame by StageScene, after the king has moved. */
    update (dialogueOpen: boolean): void {
        this.key?.update(this.king.x, this.king.y);
        this.puzzle?.update(this.king.x, this.king.y);
        this.updateInteraction(dialogueOpen);
    }

    /**
     * The gate is open or it stays shut: with the key a touch opens it, without
     * the key the same touch only repeats the locked message.
     */
    private onGateTouched (): void {
        const gate = this.gate;
        if (!gate || gate.isOpen) {
            return;
        }

        if (this.hasKey) {
            if (this.sealed && !this.sealSolved) {
                this.scene.events.emit('seal-requested');
            } else {
                gate.open();
            }
            return;
        }

        // "Find the key" would be wrong on a stage that has no key.
        if (this.expectsKey) {
            gate.onBlocked();
        }
    }

    /**
     * Debug only: opens the gate of a stage without a key (the switch stage)
     * without solving the puzzle. Stages with a key ignore it.
     */
    private debugOpenGate (): void {
        if (this.gate && (!this.expectsKey || this.sealed)) {
            this.gate.open();
        }
    }

    /**
     * Announces the nearest NPC in range (the UI draws the hint) and turns a
     * press into either "advance the open dialogue" or "start this one". This is
     * the only place that reads E and Space, and each press does exactly one
     * thing: a press made out of range cannot fire later.
     */
    private updateInteraction (dialogueOpen: boolean): void {
        const target = this.findNpcInRange(this.king.x, this.king.y);
        if (target !== this.hintTarget) {
            this.hintTarget = target;
            this.scene.events.emit('npc-hint-changed', target ? { x: target.x, y: target.y } : null);
        }

        const interact = this.input.interactPressed();
        const advance = this.input.attackPressed();

        if (dialogueOpen) {
            if (interact || advance) {
                this.scene.events.emit('dialogue-advance');
            }
            return;
        }

        if (target && interact) {
            this.talkingTo = target;
            this.scene.events.emit('dialogue-requested', target.dialogue);
        }
    }

    private findNpcInRange (x: number, y: number): Npc | null {
        let nearest: Npc | null = null;
        let nearestDistance = INTERACT_RANGE;

        for (const npc of this.npcs) {
            const distance = Phaser.Math.Distance.Between(x, y, npc.x, npc.y);
            if (distance <= nearestDistance) {
                nearest = npc;
                nearestDistance = distance;
            }
        }

        return nearest;
    }

    /** The scene's emitter outlives this object, so drop the listener. */
    private release (): void {
        this.scene.events.off('key-collected', this.onKeyCollected);
        this.scene.events.off('switches-solved', this.onSwitchesSolved);
        this.scene.events.off('dialogue-finished', this.onDialogueFinished);
        this.scene.events.off('thief-caught', this.onThiefCaught);
        this.scene.events.off('seal-solved', this.onSealSolved);
        this.hintTarget = null;
        this.hasKey = false;
    }
}

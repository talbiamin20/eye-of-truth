import Phaser from 'phaser';
import { TRAINING_MOVE_PX, TRAINING_NEXT_MS } from '../config';
import type { King } from '../entities/King';
import type { ControlAction } from './Controls';
import type { InputSystem } from './InputSystem';

/**
 * One lesson of the training ground: the line to show, the keys to draw on
 * keycaps (control actions, or `mouse` / `esc`), and the Stage event that
 * finishes it (`moved` is checked by the coach itself).
 */
export type TrainingLesson = {
    text: string;
    keys: Array<ControlAction | 'mouse' | 'esc' | 'arrows'>;
    doneOn: string;
    /** A Stage event emitted when the lesson starts (spawns the dummies). */
    starts?: string;
};

export const TRAINING_LESSONS: TrainingLesson[] = [
    { text: 'train.move', keys: ['up', 'left', 'down', 'right', 'arrows'], doneOn: 'moved' },
    { text: 'train.dash', keys: ['dash'], doneOn: 'king-dashed' },
    { text: 'train.shoot', keys: ['attack'], doneOn: 'encounter-cleared:dummies1', starts: 'training-dummies1' },
    { text: 'train.sword', keys: ['mouse'], doneOn: 'encounter-cleared:dummies2', starts: 'training-dummies2' },
    { text: 'train.talk', keys: ['interact'], doneOn: 'dialogue-finished' },
    { text: 'train.map', keys: ['map'], doneOn: 'kingdom-map-closed' },
    { text: 'train.pause', keys: ['esc'], doneOn: Phaser.Scenes.Events.RESUME },
    { text: 'train.done', keys: ['interact'], doneOn: 'training-finish' }
];

/**
 * The training ground before stage 1 (phase 6). Runs the lessons in order and
 * tells the UI's big tutorial box about each one (`training-lesson`, index,
 * total, lesson; `training-lesson-done`). Enter skips everything. When the
 * last lesson is done the run starts on stage 1.
 */
export class TrainingCoach {
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly input: InputSystem;
    private readonly nextStageId: string;
    private readonly startX: number;
    private readonly startY: number;
    private index = -1;
    private waiting = false;
    private leaving = false;

    private readonly onDone = (): void => this.finishLesson();

    constructor (scene: Phaser.Scene, king: King, input: InputSystem, nextStageId: string) {
        this.scene = scene;
        this.king = king;
        this.input = input;
        this.nextStageId = nextStageId;
        this.startX = king.x;
        this.startY = king.y;
        scene.events.on('hud-ready', this.announce, this);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('hud-ready', this.announce, this);
            this.stopListening();
        });
        this.next();
    }

    update (): void {
        if (this.leaving) {
            return;
        }
        if (this.input.skipPressed()) {
            this.leave();
            return;
        }
        const lesson = TRAINING_LESSONS[this.index];
        if (this.waiting || !lesson) {
            return;
        }
        if (lesson.doneOn === 'moved' &&
            Phaser.Math.Distance.Between(this.startX, this.startY, this.king.x, this.king.y) > TRAINING_MOVE_PX) {
            this.finishLesson();
        }
        if (lesson.doneOn === 'training-finish' && this.input.interactPressed()) {
            this.finishLesson();
        }
    }

    private next (): void {
        this.stopListening();
        this.index += 1;
        const lesson = TRAINING_LESSONS[this.index];
        if (!lesson) {
            this.leave();
            return;
        }
        this.waiting = false;
        if (lesson.doneOn !== 'moved' && lesson.doneOn !== 'training-finish') {
            this.scene.events.once(lesson.doneOn, this.onDone);
        }
        if (lesson.starts) {
            this.scene.events.emit(lesson.starts);
        }
        this.announce();
    }

    private announce (): void {
        const lesson = TRAINING_LESSONS[this.index];
        if (lesson) {
            this.scene.events.emit('training-lesson', this.index, TRAINING_LESSONS.length, lesson);
        }
    }

    private finishLesson (): void {
        if (this.waiting) {
            return;
        }
        this.waiting = true;
        this.scene.events.emit('training-lesson-done', this.index);
        this.scene.time.delayedCall(TRAINING_NEXT_MS, () => this.next());
    }

    private stopListening (): void {
        const lesson = TRAINING_LESSONS[this.index];
        if (lesson) {
            this.scene.events.off(lesson.doneOn, this.onDone);
        }
    }

    /** The run begins: stage 1, with a fresh HUD. */
    private leave (): void {
        this.leaving = true;
        this.input.enabled = false;
        this.scene.cameras.main.fadeOut(400);
        this.scene.time.delayedCall(420, () => {
            this.scene.scene.stop('UI');
            this.scene.scene.start('Stage', { stageId: this.nextStageId });
        });
    }
}

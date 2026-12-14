import Phaser from 'phaser';
import {
    ENDING_EXTRA_SOULS,
    ENDING_FILL_MS,
    ENDING_SOUL_FALL_MS,
    ENDING_SOUL_RISE_MS,
    GAME_HEIGHT,
    GAME_WIDTH
} from '../config';
import { characters, idleSheet } from '../data/characters';

/**
 * The people the king met, in the order their souls leave. Mira is last
 * (GAME_DESIGN section 9). Character ids from characters data.
 */
const MET_SOULS = ['oswin', 'brannic', 'fenn', 'sylwen', 'dorrin', 'grum', 'marla', 'nerith', 'cassian', 'mira'];
/** A nameless soul of the kingdom. */
const KINGDOM_SOUL = 'soul';

// Presentation (screen pixels).
const SOUL_HEIGHT_PX = 64;
const SOUL_ALPHA = 0.9;
/** Pale blue-white, added onto the dark: the sprite stays recognisable but glows. */
const SOUL_TINT = 0xd8e4ff;
const GLOW_RADIUS = 30;
const GLOW_ALPHA = 0.18;
const GLOW_COLOR = 0xfff2c4;
const RISE_HEIGHT = 260;
const DRIFT_X = 120;
const START_BELOW = 60;
const END_SCALE = 0.15;
/** Mira leaves alone, a moment after everyone else. */
const LAST_SOUL_EXTRA_DELAY_MS = 900;

/**
 * The souls of the kingdom rising and flowing into the bottle. Every soul is a
 * character sprite tinted white with a soft glow. `onArrive(share)` is called
 * each time one enters, with the share of souls arrived so far (0 to 1), and
 * `onDone` after the last.
 */
export class SoulStream {
    private readonly scene: Phaser.Scene;
    private readonly target: { x: number; y: number };
    private arrived = 0;
    private readonly order: string[];

    constructor (scene: Phaser.Scene, target: { x: number; y: number }) {
        this.scene = scene;
        this.target = target;
        this.order = streamOrder();
    }

    start (onArrive: (share: number) => void, onDone: () => void): void {
        const travel = ENDING_SOUL_RISE_MS + ENDING_SOUL_FALL_MS;
        const spacing = Math.max(0, ENDING_FILL_MS - travel - LAST_SOUL_EXTRA_DELAY_MS) / (this.order.length - 1);

        this.order.forEach((id, index) => {
            const last = index === this.order.length - 1;
            const delay = index * spacing + (last ? LAST_SOUL_EXTRA_DELAY_MS : 0);
            this.scene.time.delayedCall(delay, () => this.release(id, last, onArrive, onDone));
        });
    }

    private release (id: string, last: boolean, onArrive: (share: number) => void, onDone: () => void): void {
        const character = characters[id];
        if (!character) {
            return;
        }

        // Mira rises from the middle; everyone else from across the kingdom.
        const x = last ? GAME_WIDTH / 2 : Phaser.Math.Between(80, GAME_WIDTH - 80);
        const y = GAME_HEIGHT + START_BELOW;
        const glow = this.scene.add.circle(x, y, GLOW_RADIUS, GLOW_COLOR, GLOW_ALPHA);
        const soul = this.scene.add.sprite(x, y, idleSheet(id), 0)
            .setScale(SOUL_HEIGHT_PX / character.frameHeight)
            .setTint(SOUL_TINT)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(SOUL_ALPHA);
        const parts = [glow, soul];

        this.scene.tweens.add({
            targets: parts,
            x: x + Phaser.Math.Between(-DRIFT_X, DRIFT_X),
            y: y - RISE_HEIGHT,
            duration: ENDING_SOUL_RISE_MS,
            ease: 'Sine.easeOut',
            onComplete: () => {
                this.scene.tweens.add({
                    targets: parts,
                    x: this.target.x,
                    y: this.target.y,
                    scale: END_SCALE,
                    alpha: 0,
                    duration: ENDING_SOUL_FALL_MS,
                    ease: 'Sine.easeIn',
                    onComplete: () => {
                        parts.forEach((part) => part.destroy());
                        this.arrived += 1;
                        onArrive(this.arrived / this.order.length);
                        if (last) {
                            onDone();
                        }
                    }
                });
            }
        });
    }
}

/** The met souls with the nameless ones spread between them; Mira stays last. */
function streamOrder (): string[] {
    const named = MET_SOULS.slice(0, -1);
    const order: string[] = [];
    const total = named.length + ENDING_EXTRA_SOULS;

    for (let i = 0, n = 0; i < total; i++) {
        const nameDue = n < named.length && (i * named.length) / total >= n;
        order.push(nameDue ? named[n++] : KINGDOM_SOUL);
    }

    order.push(MET_SOULS[MET_SOULS.length - 1]);
    return order;
}

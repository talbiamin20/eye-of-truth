import Phaser from 'phaser';
import {
    ENDING_FADE_MS,
    ENDING_FILL_MS,
    ENDING_HOLD_MS,
    ENDING_LINE_PAUSE_MS,
    ENDING_TYPE_CPS,
    GAME_HEIGHT,
    GAME_WIDTH
} from '../config';
import { characters, idleSheet } from '../data/characters';
import { BottleGraphic } from '../systems/BottleGraphic';
import { GameState } from '../systems/GameState';
import { I18n } from '../systems/I18n';
import { drawStarBackdrop } from '../systems/MenuBackdrop';
import { SoulStream } from '../systems/SoulStream';

type EndingPhase = 'souls' | 'drink' | 'words' | 'leaving';

// Layout and look, in screen pixels. Placeholder throne room drawn in code.
const FLASH_MS = 1200;
const CUT_MS = 900;
const STREAM_BOTTLE = { x: GAME_WIDTH / 2, y: 560, unit: 10 };
const ROOM_COLOR = 0x120e1a;
const FLOOR_COLOR = 0x1d1726;
const CARPET_COLOR = 0x3a1420;
const THRONE_COLOR = 0x2a2233;
const KING_Y = 470;
const KING_SCALE = 7;
const PALE_TINT = { r: 150, g: 160, b: 185 };
const DRINK_BOTTLE = { x: GAME_WIDTH / 2 + 110, y: 470, unit: 5 };
const PROMPT_Y = 600;
const BAR = { w: 320, h: 14, y: 650, back: 0x2a2440, front: 0xfff2c4 };
/** Letting go drains the bar this many times faster than holding fills it. */
const RELEASE_DRAIN = 2;
const WORD_SIZE = 44;
const WORD_COLOR = '#e8e4f0';
const WORD_Y = [300, 380];

/**
 * The ending (GAME_DESIGN section 9). The star has closed; the souls of the
 * kingdom stream into the bottle; in the empty throne room the player holds E
 * to drink it while the light leaves the bottle and the king turns pale; then
 * "You are immortal." and "Forever is a long time to be alone." appear, and
 * the credits roll. The run is over, so GameState is reset.
 */
export class EndingScene extends Phaser.Scene {
    private phase: EndingPhase = 'souls';
    private bottle: BottleGraphic | null = null;
    private king: Phaser.GameObjects.Sprite | null = null;
    private bar: Phaser.GameObjects.Graphics | null = null;
    private prompt: Phaser.GameObjects.Text | null = null;
    private drinkKey: Phaser.Input.Keyboard.Key | null = null;
    private held = 0;

    constructor () {
        super('Ending');
    }

    create (): void {
        this.phase = 'souls';
        this.held = 0;
        this.drinkKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.E) ?? null;
        this.game.events.emit('music-request', 'music_end');
        this.game.events.emit('sfx-request', 'sfx_star');

        drawStarBackdrop(this);
        this.cameras.main.flash(FLASH_MS, 255, 255, 255);

        const bottle = new BottleGraphic(this, STREAM_BOTTLE.x, STREAM_BOTTLE.y, STREAM_BOTTLE.unit);
        this.bottle = bottle;
        const mouth = { x: STREAM_BOTTLE.x, y: STREAM_BOTTLE.y - 16 * STREAM_BOTTLE.unit };

        this.time.delayedCall(FLASH_MS, () => {
            new SoulStream(this, mouth).start(
                (share) => bottle.setFill(share),
                () => this.time.delayedCall(ENDING_FILL_MS / 6, () => this.cutToThroneRoom())
            );
        });
    }

    update (_time: number, delta: number): void {
        if (this.phase === 'drink') {
            this.updateDrink(delta);
        }
    }

    private cutToThroneRoom (): void {
        this.cameras.main.fadeOut(CUT_MS, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.children.removeAll(true);
            this.buildThroneRoom();
            this.phase = 'drink';
            this.cameras.main.fadeIn(CUT_MS, 0, 0, 0);
        });
    }

    private buildThroneRoom (): void {
        this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, ROOM_COLOR).setOrigin(0, 0);
        this.add.rectangle(0, GAME_HEIGHT * 0.55, GAME_WIDTH, GAME_HEIGHT * 0.45, FLOOR_COLOR).setOrigin(0, 0);
        this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT * 0.55, 180, GAME_HEIGHT * 0.45, CARPET_COLOR).setOrigin(0.5, 0);
        this.add.rectangle(GAME_WIDTH / 2, KING_Y - 40, 150, 210, THRONE_COLOR).setOrigin(0.5, 1);
        this.add.rectangle(GAME_WIDTH / 2, KING_Y - 40, 210, 60, THRONE_COLOR).setOrigin(0.5, 1);

        const king = characters.king;
        this.king = this.add.sprite(GAME_WIDTH / 2, KING_Y, idleSheet(king.id), 0)
            .setOrigin(king.origin.x, king.origin.y)
            .setScale(KING_SCALE);

        this.bottle = new BottleGraphic(this, DRINK_BOTTLE.x, DRINK_BOTTLE.y, DRINK_BOTTLE.unit).setFill(1);
        this.prompt = this.add.text(GAME_WIDTH / 2, PROMPT_Y, I18n.t('end.hold'), {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: '34px',
            color: WORD_COLOR,
            rtl: I18n.isRtl()
        }).setOrigin(0.5);
        this.bar = this.add.graphics();
        this.drawBar(0);
    }

    /** Holding E drinks; letting go makes the bar drop. Nothing goes on until it is full. */
    private updateDrink (delta: number): void {
        const holding = this.drinkKey?.isDown ?? false;
        const step = delta / ENDING_HOLD_MS;
        this.held = Phaser.Math.Clamp(this.held + (holding ? step : -step * RELEASE_DRAIN), 0, 1);

        this.drawBar(this.held);
        this.bottle?.setFill(1 - this.held);
        this.king?.setTint(paleTint(this.held));

        if (this.held >= 1) {
            this.finishDrink();
        }
    }

    private finishDrink (): void {
        this.phase = 'words';
        this.prompt?.destroy();
        this.bar?.destroy();
        this.bottle?.setVisible(false);
        this.game.events.emit('music-request', null);
        this.game.events.emit('sfx-request', 'sfx_drink');

        this.time.delayedCall(ENDING_LINE_PAUSE_MS, () => {
            this.typeLine('end.immortal', WORD_Y[0], () => {
                this.time.delayedCall(ENDING_LINE_PAUSE_MS, () => {
                    this.typeLine('end.alone', WORD_Y[1], () => this.leave());
                });
            });
        });
    }

    /** Reveals a line letter by letter at ENDING_TYPE_CPS, then calls `done`. */
    private typeLine (key: string, y: number, done: () => void): void {
        const full = I18n.t(key);
        const text = this.add.text(GAME_WIDTH / 2, y, '', {
            fontFamily: 'Cairo',
            fontSize: `${WORD_SIZE}px`,
            color: WORD_COLOR,
            rtl: I18n.isRtl()
        }).setOrigin(0.5);

        let shown = 0;
        this.time.addEvent({
            delay: 1000 / ENDING_TYPE_CPS,
            repeat: full.length - 1,
            callback: () => {
                shown += 1;
                text.setText(full.slice(0, shown));
                if (shown >= full.length) {
                    done();
                }
            }
        });
    }

    private leave (): void {
        if (this.phase === 'leaving') {
            return;
        }
        this.phase = 'leaving';
        this.time.delayedCall(ENDING_LINE_PAUSE_MS, () => {
            this.cameras.main.fadeOut(ENDING_FADE_MS, 0, 0, 0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                GameState.reset();
                this.scene.start('Credits');
            });
        });
    }

    private drawBar (progress: number): void {
        const g = this.bar?.clear();
        if (!g) {
            return;
        }
        const left = (GAME_WIDTH - BAR.w) / 2;
        g.fillStyle(BAR.back, 1).fillRect(left, BAR.y, BAR.w, BAR.h);
        // Arabic reads right to left, so the bar fills from the right.
        const fillW = BAR.w * progress;
        const fillLeft = I18n.isRtl() ? left + BAR.w - fillW : left;
        g.fillStyle(BAR.front, 1).fillRect(fillLeft, BAR.y, fillW, BAR.h);
    }
}

/** White (no change) at 0, the pale grey-blue of PALE_TINT at 1. */
function paleTint (progress: number): number {
    const r = Math.round(255 + (PALE_TINT.r - 255) * progress);
    const g = Math.round(255 + (PALE_TINT.g - 255) * progress);
    const b = Math.round(255 + (PALE_TINT.b - 255) * progress);
    return Phaser.Display.Color.GetColor(r, g, b);
}

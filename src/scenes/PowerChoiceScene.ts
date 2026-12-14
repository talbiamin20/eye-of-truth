import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { getPower } from '../data/powers';
import type { PowerDef } from '../data/powers';
import { I18n } from '../systems/I18n';
import { drawOverlay } from '../systems/MenuBackdrop';
import { buildPowerCard, CARD_W } from '../systems/PowerCardArt';
import type { PowerCard } from '../systems/PowerCardArt';

// Layout in screen pixels (this scene runs at zoom 1).
const CARD_GAP = 46;
const CARD_Y = 410;
const TITLE_Y = 110;
const HINT_Y = 676;
const LIFT = 22;
const RAY_COUNT = 18;
const RAY_LENGTH = 900;
/** Keys pressed this soon after opening are ignored (Space and E may still be held from the fight). */
const ARM_MS = 400;
const KEY_CODES = ['Digit1', 'Digit2', 'Digit3'];

type Card = PowerCard & { power: PowerDef; ready: boolean };

/**
 * Level-up: the world is paused underneath, three power cards pop in, the
 * player picks one with 1/2/3, left/right + Enter, or the mouse. The pick is
 * announced to the Stage as `power-chosen`, then Stage and HUD resume.
 */
export class PowerChoiceScene extends Phaser.Scene {
    private cards: Card[] = [];
    private index = 0;
    private openedAt = 0;
    private done = false;

    constructor () {
        super('PowerChoice');
    }

    create (data: { options: string[]; picked?: number[]; level: number }): void {
        this.cards = [];
        this.index = 0;
        this.done = false;
        this.openedAt = this.time.now;
        drawOverlay(this, 0.8);
        this.addRays();

        const rtl = I18n.isRtl();
        const title = this.add.text(GAME_WIDTH / 2, TITLE_Y, I18n.t('ui.level_up'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '46px', color: '#ffe08a', rtl,
            stroke: '#3a2400', strokeThickness: 8,
            shadow: { offsetX: 0, offsetY: 6, color: '#000000', blur: 10, fill: true, stroke: true }
        }).setOrigin(0.5);
        this.tweens.add({ targets: title, scale: { from: 0.4, to: 1 }, duration: 380, ease: 'Back.easeOut' });
        this.add.text(GAME_WIDTH / 2, HINT_Y, I18n.t('ui.pick_hint'), {
            fontFamily: 'Cairo', fontSize: '22px', color: '#b9b3cc', rtl
        }).setOrigin(0.5);

        data.options.forEach((id, i) => this.cards.push(this.buildCard(getPower(id), data.picked?.[i] ?? 0, i, data.options.length, rtl)));
        this.select(0);
        this.game.events.emit('sfx-request', 'sfx_star');

        const onKey = (event: KeyboardEvent): void => this.onKey(event);
        this.input.keyboard?.on('keydown', onKey);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', onKey));
    }

    private buildCard (power: PowerDef, picked: number, i: number, count: number, rtl: boolean): Card {
        const slot = rtl ? count - 1 - i : i;
        const totalW = count * CARD_W + (count - 1) * CARD_GAP;
        const x = (GAME_WIDTH - totalW) / 2 + CARD_W / 2 + slot * (CARD_W + CARD_GAP);
        const card = buildPowerCard(this, power, picked, i + 1, x, CARD_Y);
        const box = card.box;
        box.setInteractive({ useHandCursor: true });
        box.on('pointerover', () => this.select(i));
        box.on('pointerdown', () => this.pick(i));
        // Cards flip in one after another, rising from below.
        box.setScale(0, 1).y = CARD_Y + 120;
        const entry: Card = { ...card, power, ready: false };
        this.tweens.add({
            targets: box, scaleX: 1, y: CARD_Y, duration: 420, delay: 150 + i * 120, ease: 'Back.easeOut',
            onComplete: () => { entry.ready = true; this.lift(entry, i === this.index); }
        });
        return entry;
    }

    /** Slow golden rays turning behind the cards: a level-up should feel like a prize. */
    private addRays (): void {
        const rays = this.add.graphics().setPosition(GAME_WIDTH / 2, CARD_Y).setBlendMode(Phaser.BlendModes.ADD);
        const step = (Math.PI * 2) / RAY_COUNT;
        for (let i = 0; i < RAY_COUNT; i++) {
            const a = i * step;
            rays.fillStyle(0xffd75e, i % 2 === 0 ? 0.05 : 0.025).fillTriangle(0, 0,
                Math.cos(a) * RAY_LENGTH, Math.sin(a) * RAY_LENGTH,
                Math.cos(a + step * 0.6) * RAY_LENGTH, Math.sin(a + step * 0.6) * RAY_LENGTH);
        }
        rays.setAlpha(0);
        this.tweens.add({ targets: rays, alpha: 1, duration: 500 });
        this.tweens.add({ targets: rays, angle: 360, duration: 40000, repeat: -1 });
    }

    private onKey (event: KeyboardEvent): void {
        if (event.repeat || this.time.now - this.openedAt < ARM_MS) {
            return;
        }
        const direct = KEY_CODES.indexOf(event.code);
        const step = I18n.isRtl() ? -1 : 1;
        if (direct >= 0 && direct < this.cards.length) {
            this.pick(direct);
        } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
            this.select(Phaser.Math.Wrap(this.index - step, 0, this.cards.length));
        } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
            this.select(Phaser.Math.Wrap(this.index + step, 0, this.cards.length));
        } else if (event.code === 'Enter' || event.code === 'KeyE') {
            this.pick(this.index);
        }
    }

    private select (i: number): void {
        if (this.done) {
            return;
        }
        if (i !== this.index) {
            this.game.events.emit('menu-move');
        }
        this.index = i;
        this.cards.forEach((card, n) => {
            const on = n === i;
            card.setSelected(on);
            if (card.ready) {
                this.lift(card, on);
            }
        });
    }

    /** The chosen card rises and grows a little; the others step back. */
    private lift (card: Card, on: boolean): void {
        this.tweens.killTweensOf(card.box);
        this.tweens.add({
            targets: card.box, y: CARD_Y - (on ? LIFT : 0), scaleX: on ? 1.06 : 0.95, scaleY: on ? 1.06 : 0.95,
            duration: 160, ease: 'Quad.easeOut'
        });
    }

    private pick (i: number): void {
        if (this.done || this.time.now - this.openedAt < ARM_MS) {
            return;
        }
        this.done = true;
        this.select(i);
        this.game.events.emit('menu-select');
        const chosen = this.cards[i];
        this.tweens.killTweensOf(chosen.box);
        this.tweens.add({
            targets: chosen.box, scale: 1.15, duration: 160, yoyo: true,
            onComplete: () => this.close(chosen.power.id)
        });
    }

    private close (id: string): void {
        this.scene.get('Stage').events.emit('power-chosen', id);
        this.scene.resume('Stage');
        this.scene.resume('UI');
        this.scene.stop();
    }
}

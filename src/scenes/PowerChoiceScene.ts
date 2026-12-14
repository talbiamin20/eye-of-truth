import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { getPower } from '../data/powers';
import type { PowerDef } from '../data/powers';
import { I18n } from '../systems/I18n';
import { drawOverlay } from '../systems/MenuBackdrop';

// Layout in screen pixels (this scene runs at zoom 1).
const CARD_W = 300;
const CARD_H = 360;
const CARD_GAP = 40;
const CARD_Y = 400;
const TITLE_Y = 130;
const HINT_Y = 660;
const LIFT = 18;
/** Keys pressed this soon after opening are ignored (Space and E may still be held from the fight). */
const ARM_MS = 400;
const KEY_CODES = ['Digit1', 'Digit2', 'Digit3'];

type Card = { power: PowerDef; box: Phaser.GameObjects.Container; frame: Phaser.GameObjects.Graphics };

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

    create (data: { options: string[]; level: number }): void {
        this.cards = [];
        this.index = 0;
        this.done = false;
        this.openedAt = this.time.now;
        drawOverlay(this, 0.75);

        const rtl = I18n.isRtl();
        const title = this.add.text(GAME_WIDTH / 2, TITLE_Y, I18n.t('ui.level_up'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '44px', color: '#ffe08a', rtl,
            stroke: '#3a2400', strokeThickness: 8
        }).setOrigin(0.5);
        this.tweens.add({ targets: title, scale: { from: 0.4, to: 1 }, duration: 380, ease: 'Back.easeOut' });
        this.add.text(GAME_WIDTH / 2, HINT_Y, I18n.t('ui.pick_hint'), {
            fontFamily: 'Cairo', fontSize: '22px', color: '#b9b3cc', rtl
        }).setOrigin(0.5);

        data.options.forEach((id, i) => this.cards.push(this.buildCard(getPower(id), i, data.options.length, rtl)));
        this.select(0);
        this.game.events.emit('sfx-request', 'sfx_star');

        const onKey = (event: KeyboardEvent): void => this.onKey(event);
        this.input.keyboard?.on('keydown', onKey);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', onKey));
    }

    private buildCard (power: PowerDef, i: number, count: number, rtl: boolean): Card {
        const slot = rtl ? count - 1 - i : i;
        const totalW = count * CARD_W + (count - 1) * CARD_GAP;
        const x = (GAME_WIDTH - totalW) / 2 + CARD_W / 2 + slot * (CARD_W + CARD_GAP);
        const frame = this.add.graphics();
        const gem = this.add.graphics();
        gem.fillStyle(power.color, 0.25).fillCircle(0, -100, 58);
        gem.fillStyle(power.color, 1).fillCircle(0, -100, 40);
        gem.fillStyle(0xffffff, 0.55).fillCircle(-12, -114, 11);
        const style = { fontFamily: 'Cairo', color: '#ffffff', rtl, align: 'center' as const };
        const name = this.add.text(0, 6, I18n.t(power.nameKey), { ...style, fontStyle: 'bold', fontSize: '30px', wordWrap: { width: CARD_W - 30 } }).setOrigin(0.5, 0);
        const desc = this.add.text(0, 84, I18n.t(power.descKey), { ...style, fontSize: '22px', color: '#d8d2ea', wordWrap: { width: CARD_W - 40 } }).setOrigin(0.5, 0);
        const number = this.add.text(0, CARD_H / 2 - 26, String(i + 1), { ...style, fontStyle: 'bold', fontSize: '26px', color: '#ffe08a' }).setOrigin(0.5);
        const box = this.add.container(x, CARD_Y, [frame, gem, name, desc, number]).setSize(CARD_W, CARD_H);

        box.setInteractive({ useHandCursor: true });
        box.on('pointerover', () => this.select(i));
        box.on('pointerdown', () => this.pick(i));
        box.setScale(0.2).setAlpha(0);
        this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 320, delay: 120 + i * 90, ease: 'Back.easeOut' });
        return { power, box, frame };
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
            card.frame.clear();
            card.frame.fillStyle(on ? 0x2d2442 : 0x1b1626, 0.97).fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 18);
            card.frame.lineStyle(on ? 5 : 2, on ? card.power.color : 0x4a4560, 1).strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 18);
            card.box.y = CARD_Y - (on ? LIFT : 0);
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

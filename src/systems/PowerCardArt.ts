import Phaser from 'phaser';
import type { PowerDef } from '../data/powers';
import { I18n } from './I18n';
import { drawPowerIcon } from './PowerIcons';

// Card art in screen pixels (the PowerChoice scene runs at zoom 1). Drawn in code.
export const CARD_W = 280;
export const CARD_H = 400;
const RADIUS = 20;
const ICON_Y = -96;
const NAME_Y = 4;
const DESC_Y = 62;
const PIPS_Y = CARD_H / 2 - 34;
const BODY_BANDS = 24;
const GOLD = 0xffd75e;
const GOLD_DARK = 0x8a6a22;
const NIGHT = 0x120c1c;
/** Powers that can be picked this often or more show no pips (the snack). */
const NO_PIPS_FROM = 10;

export type PowerCard = {
    box: Phaser.GameObjects.Container;
    setSelected: (on: boolean) => void;
};

/** Mixes `color` toward black (`amount` 0..1). */
function shade (color: number, amount: number): number {
    const k = 1 - amount;
    const r = Math.round(((color >> 16) & 0xff) * k);
    const g = Math.round(((color >> 8) & 0xff) * k);
    const b = Math.round((color & 0xff) * k);
    return (r << 16) | (g << 8) | b;
}

/**
 * One level-up card: a coloured body fading to night, a gold frame with
 * corner gems, a medallion with the power's picture, a ribbon with its funny
 * name, the description, and pips for how often it was already taken.
 */
export function buildPowerCard (
    scene: Phaser.Scene, power: PowerDef, picked: number, keyNumber: number, x: number, y: number
): PowerCard {
    const rtl = I18n.isRtl();
    const glow = scene.add.image(0, 0, 'glow').setScale(3.2, 4).setTint(power.color)
        .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    const body = scene.add.graphics();
    drawBody(body, power.color);
    const frame = scene.add.graphics();
    const medal = scene.add.graphics();
    drawMedal(medal, power.color);
    const icon = scene.add.graphics().setPosition(0, ICON_Y).setScale(1.25);
    drawPowerIcon(icon, power.icon, power.color);
    const ribbon = scene.add.graphics();
    drawRibbon(ribbon, power.color);
    const pips = scene.add.graphics();
    drawPips(pips, power, picked);

    const style = { fontFamily: 'Cairo', color: '#ffffff', rtl, align: 'center' as const };
    const name = scene.add.text(0, NAME_Y, I18n.t(power.nameKey), {
        ...style, fontStyle: 'bold', fontSize: '26px', stroke: '#1a1226', strokeThickness: 5,
        wordWrap: { width: CARD_W - 50, useAdvancedWrap: true }
    }).setOrigin(0.5);
    const desc = scene.add.text(0, DESC_Y, I18n.t(power.descKey), {
        ...style, fontSize: '20px', color: '#e8e0ff', wordWrap: { width: CARD_W - 44, useAdvancedWrap: true }
    }).setOrigin(0.5, 0);
    const badge = scene.add.graphics();
    badge.fillStyle(NIGHT, 1).fillCircle(0, 0, 19).lineStyle(3, GOLD, 1).strokeCircle(0, 0, 19);
    const badgeX = (rtl ? 1 : -1) * (CARD_W / 2 - 6);
    badge.setPosition(badgeX, -CARD_H / 2 + 6);
    const number = scene.add.text(badgeX, -CARD_H / 2 + 5, String(keyNumber), {
        fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '22px', color: '#ffe08a'
    }).setOrigin(0.5);

    const box = scene.add.container(x, y, [glow, body, frame, medal, icon, ribbon, name, desc, pips, badge, number])
        .setSize(CARD_W, CARD_H);
    scene.tweens.add({ targets: icon, y: ICON_Y - 5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const setSelected = (on: boolean): void => {
        drawFrame(frame, power.color, on);
        glow.setAlpha(on ? 0.75 : 0);
        box.setAlpha(on ? 1 : 0.8);
    };
    return { box, setSelected };
}

function drawBody (g: Phaser.GameObjects.Graphics, color: number): void {
    g.fillStyle(NIGHT, 1).fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, RADIUS);
    const bandH = (CARD_H * 0.62) / BODY_BANDS;
    for (let i = 0; i < BODY_BANDS; i++) {
        const top = -CARD_H / 2 + 10 + i * bandH;
        g.fillStyle(shade(color, 0.35 + (i / BODY_BANDS) * 0.6), 0.85).fillRect(-CARD_W / 2 + 8, top, CARD_W - 16, bandH + 1);
    }
    // A few faint stars in the dark lower half.
    g.fillStyle(0xffffff, 0.18);
    for (const [sx, sy] of [[-90, 110], [70, 140], [100, 90], [-60, 160], [20, 120]]) {
        g.fillCircle(sx, sy, 1.5);
    }
}

function drawFrame (g: Phaser.GameObjects.Graphics, color: number, on: boolean): void {
    g.clear();
    g.lineStyle(on ? 6 : 4, on ? GOLD : GOLD_DARK, 1).strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, RADIUS);
    g.lineStyle(2, on ? color : shade(color, 0.4), 1).strokeRoundedRect(-CARD_W / 2 + 9, -CARD_H / 2 + 9, CARD_W - 18, CARD_H - 18, RADIUS - 8);
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const px = cx * (CARD_W / 2 - 16);
        const py = cy * (CARD_H / 2 - 16);
        g.fillStyle(on ? GOLD : GOLD_DARK, 1).fillTriangle(px - 9, py, px, py - 9, px + 9, py).fillTriangle(px - 9, py, px, py + 9, px + 9, py);
        g.fillStyle(color, 1).fillCircle(px, py, 3);
    }
}

function drawMedal (g: Phaser.GameObjects.Graphics, color: number): void {
    g.fillStyle(color, 0.25).fillCircle(0, ICON_Y, 66);
    g.fillStyle(GOLD_DARK, 1).fillCircle(0, ICON_Y, 54);
    g.fillStyle(GOLD, 1).fillCircle(0, ICON_Y, 50);
    g.fillStyle(NIGHT, 1).fillCircle(0, ICON_Y, 44);
    g.fillStyle(shade(color, 0.6), 1).fillCircle(0, ICON_Y, 40);
    g.lineStyle(2, 0xffffff, 0.15).strokeCircle(0, ICON_Y, 34);
}

function drawRibbon (g: Phaser.GameObjects.Graphics, color: number): void {
    const w = CARD_W - 26;
    const h = 46;
    const tail = 14;
    const dark = shade(color, 0.55);
    g.fillStyle(shade(color, 0.75), 1)
        .fillTriangle(-w / 2 - tail, NAME_Y - h / 2 + 6, -w / 2, NAME_Y - h / 2 + 6, -w / 2, NAME_Y + h / 2 + 6)
        .fillTriangle(w / 2 + tail, NAME_Y - h / 2 + 6, w / 2, NAME_Y - h / 2 + 6, w / 2, NAME_Y + h / 2 + 6);
    g.fillStyle(dark, 1).fillRect(-w / 2, NAME_Y - h / 2, w, h);
    g.lineStyle(2, GOLD, 0.9).strokeRect(-w / 2, NAME_Y - h / 2, w, h);
    g.lineStyle(2, GOLD, 0.6).lineBetween(-CARD_W / 2 + 40, DESC_Y - 8, CARD_W / 2 - 40, DESC_Y - 8);
    g.fillStyle(GOLD, 1).fillTriangle(-7, DESC_Y - 8, 0, DESC_Y - 15, 7, DESC_Y - 8).fillTriangle(-7, DESC_Y - 8, 0, DESC_Y - 1, 7, DESC_Y - 8);
}

/** Taken pips are gold, the one this pick adds glows in the card colour. */
function drawPips (g: Phaser.GameObjects.Graphics, power: PowerDef, picked: number): void {
    if (power.max >= NO_PIPS_FROM) {
        return;
    }
    const gap = 26;
    const left = -((power.max - 1) * gap) / 2;
    for (let i = 0; i < power.max; i++) {
        const px = left + i * gap;
        const fill = i < picked ? GOLD : (i === picked ? power.color : 0x2a2238);
        g.fillStyle(fill, 1).fillTriangle(px - 9, PIPS_Y, px, PIPS_Y - 9, px + 9, PIPS_Y).fillTriangle(px - 9, PIPS_Y, px, PIPS_Y + 9, px + 9, PIPS_Y);
        g.lineStyle(2, i === picked ? 0xffffff : GOLD_DARK, 1).strokeTriangle(px - 9, PIPS_Y, px, PIPS_Y - 9, px + 9, PIPS_Y).strokeTriangle(px - 9, PIPS_Y, px, PIPS_Y + 9, px + 9, PIPS_Y);
    }
}

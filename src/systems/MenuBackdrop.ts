import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { KINGDOM_MAP, MAP_VERTICES, STAR_ORDER } from '../data/kingdomMap';

// Code-drawn backdrop for the menus. Presentation values, not balance numbers.
const BACKGROUND_COLOR = 0x0d0b14;
const STAR_COLOR = 0xffe9a8;
const STAR_LINE_WIDTH = 2;
const STAR_ALPHA_MIN = 0.06;
const STAR_ALPHA_MAX = 0.18;
const STAR_GLOW_MS = 4000;
const OVERLAY_COLOR = 0x000000;
const OVERLAY_ALPHA = 0.7;

/** A plain dark screen with the star of the kingdom glowing faintly behind. */
export function drawStarBackdrop (scene: Phaser.Scene): void {
    scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, BACKGROUND_COLOR).setOrigin(0, 0);

    const star = scene.add.graphics();
    star.lineStyle(STAR_LINE_WIDTH, STAR_COLOR, 1);
    STAR_ORDER.forEach((from, index) => {
        const to = STAR_ORDER[(index + 1) % STAR_ORDER.length];
        star.lineBetween(
            MAP_VERTICES[from].x * KINGDOM_MAP.scale,
            MAP_VERTICES[from].y * KINGDOM_MAP.scale,
            MAP_VERTICES[to].x * KINGDOM_MAP.scale,
            MAP_VERTICES[to].y * KINGDOM_MAP.scale
        );
    });
    star.setAlpha(STAR_ALPHA_MIN);
    scene.tweens.add({
        targets: star,
        alpha: STAR_ALPHA_MAX,
        duration: STAR_GLOW_MS / 2,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
    });
}

/** A dark veil over a paused game (pause and death screens). */
export function drawOverlay (scene: Phaser.Scene, alpha = OVERLAY_ALPHA): void {
    scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, OVERLAY_COLOR, alpha).setOrigin(0, 0);
}

/** A large centred heading in Cairo bold, in the current reading direction. */
export function addHeading (
    scene: Phaser.Scene,
    y: number,
    text: string,
    fontSize: number,
    rtl: boolean,
    color = '#ffe9a8'
): Phaser.GameObjects.Text {
    return scene.add.text(GAME_WIDTH / 2, y, text, {
        fontFamily: 'Cairo',
        fontStyle: 'bold',
        fontSize: `${fontSize}px`,
        color,
        rtl
    }).setOrigin(0.5);
}

/** A dark rounded panel so menu text stays readable over the night backdrop. */
export function drawMenuPanel (scene: Phaser.Scene, centerY: number, width: number, height: number): void {
    const left = GAME_WIDTH / 2 - width / 2;
    const top = centerY - height / 2;
    scene.add.graphics()
        .fillStyle(0x0b0820, 0.78).fillRoundedRect(left, top, width, height, 22)
        .lineStyle(2, 0xffd75e, 0.5).strokeRoundedRect(left, top, width, height, 22);
}

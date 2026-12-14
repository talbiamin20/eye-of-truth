import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';

/** Texture key of the throne-room picture (see CREDITS.md). */
export const TITLE_BG_TEXTURE = 'title_bg';
export const TITLE_BG_FILE = 'assets/ui/title_bg.jpg';

// Places in the picture (screen pixels, the picture fills 1280x720).
// Presentation values only, so they stay here and not in config.ts.
const EYE = { x: 742, y: 148 };
const POTION = { x: 442, y: 360 };
/** The right column (title and buttons) is shaded from here to the edge. */
const SHADE_FROM_X = 780;
const SHADE_BANDS = 32;
const SHADE_MAX_ALPHA = 0.62;
const DIM_ALPHA = 0.55;

/**
 * Draws the title backdrop and starts its small loops: the throne-room
 * picture, the eye in the window glowing, magic drifting from the king's
 * potion and dust in the air. Call first in create(). Settings and Credits
 * pass `dim` so their panel text stays calm and readable.
 */
export function drawTitleBackdrop (scene: Phaser.Scene, dim = false): void {
    scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, TITLE_BG_TEXTURE).setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    drawEyeGlow(scene);
    drawPotionMagic(scene);
    drawDust(scene);
    if (dim) {
        scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030c, DIM_ALPHA);
    } else {
        drawRightShade(scene);
    }
}

/** The Eye of Truth breathes: a soft violet glow that swells and fades. */
function drawEyeGlow (scene: Phaser.Scene): void {
    const glow = scene.add.image(EYE.x, EYE.y, 'glow').setScale(1.6).setTint(0xb48cff)
        .setAlpha(0.25).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: glow, alpha: 0.6, scale: 2.1, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const twinkle = scene.add.image(EYE.x, EYE.y, 'spark').setScale(3).setTint(0xffffff)
        .setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: twinkle, alpha: 1, scale: 5, duration: 500, yoyo: true, repeat: -1, repeatDelay: 2600, ease: 'Quad.easeOut' });
}

/** Sparks of violet and teal curl up out of the potion the king holds. */
function drawPotionMagic (scene: Phaser.Scene): void {
    scene.add.particles(POTION.x, POTION.y, 'spark', {
        x: { min: -14, max: 14 },
        y: { min: -10, max: 10 },
        speedY: { min: -40, max: -14 },
        speedX: { min: -22, max: 22 },
        lifespan: 2600,
        frequency: 90,
        scale: { start: 1.3, end: 0.2 },
        alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => Math.sin(t * Math.PI) },
        tint: [0xc08cff, 0x7ff0e6, 0xffffff],
        blendMode: Phaser.BlendModes.ADD
    });
}

/** Faint motes floating through the whole room. */
function drawDust (scene: Phaser.Scene): void {
    scene.add.particles(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'spark', {
        x: { min: -GAME_WIDTH / 2, max: GAME_WIDTH / 2 },
        y: { min: -GAME_HEIGHT / 2, max: GAME_HEIGHT / 2 },
        speedY: { min: -10, max: -3 },
        speedX: { min: -6, max: 6 },
        lifespan: 5000,
        frequency: 260,
        scale: { start: 0.8, end: 0.3 },
        alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => 0.6 * Math.sin(t * Math.PI) },
        tint: 0xfff0c0,
        blendMode: Phaser.BlendModes.ADD
    });
}

/** Darkens the stone wall on the right so the title and buttons read clearly. */
function drawRightShade (scene: Phaser.Scene): void {
    const shade = scene.add.graphics();
    const bandW = (GAME_WIDTH - SHADE_FROM_X) / SHADE_BANDS;
    for (let i = 0; i < SHADE_BANDS; i++) {
        const alpha = SHADE_MAX_ALPHA * Math.min(1, (i + 1) / (SHADE_BANDS * 0.6));
        shade.fillStyle(0x05030c, alpha).fillRect(SHADE_FROM_X + i * bandW, 0, bandW + 1, GAME_HEIGHT);
    }
}

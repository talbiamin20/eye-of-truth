import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { characters, walkSheet } from '../data/characters';

// The title screen's night scene, drawn in code (no images, no AI art).
// Presentation values only, so they stay here and not in config.ts.
const SKY_TOP = 0x0b0820;
const SKY_BOTTOM = 0x3b2352;
const HORIZON_Y = 540;
const SKY_BANDS = 36;
const STAR_COUNT = 80;
const MOON = { x: 1060, y: 140, r: 54 };
const STAR_CENTER = { x: 640, y: 250, r: 230 };
const FAR_HILL = 0x241837;
const NEAR_HILL = 0x150f22;
const CASTLE = 0x100b1a;
const WINDOW = 0xffd75e;
const GROUND_Y = 690;
const PARADE_SCALE = 4;
const PARADE_SPEED = 150; // screen px per second
const PARADE_GAP = 78;

/** The cast of the chase: the king first, then the mob that wants him gone. */
const PARADE = ['king', 'villager4', 'villager4', 'lion', 'grum_minion', 'villager4'];

/**
 * Draws the whole backdrop and starts its loops. Call first in create().
 * Settings and Credits use it without the chase, so their text stays calm.
 */
export function drawTitleBackdrop (scene: Phaser.Scene, withParade = true): void {
    drawSky(scene);
    drawStars(scene);
    drawMoon(scene);
    drawKingdomStar(scene);
    drawHills(scene);
    drawCastle(scene);
    drawFireflies(scene);
    if (withParade) {
        startParade(scene);
    }
}

function drawSky (scene: Phaser.Scene): void {
    const sky = scene.add.graphics();
    const top = Phaser.Display.Color.IntegerToColor(SKY_TOP);
    const bottom = Phaser.Display.Color.IntegerToColor(SKY_BOTTOM);
    const bandH = HORIZON_Y / SKY_BANDS;
    for (let i = 0; i < SKY_BANDS; i++) {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, bottom, SKY_BANDS - 1, i);
        sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(0, i * bandH, GAME_WIDTH, bandH + 1);
    }
    sky.fillStyle(SKY_BOTTOM, 1).fillRect(0, HORIZON_Y, GAME_WIDTH, GAME_HEIGHT - HORIZON_Y);
}

function drawStars (scene: Phaser.Scene): void {
    for (let i = 0; i < STAR_COUNT; i++) {
        const star = scene.add.image(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(0, HORIZON_Y - 80), 'spark')
            .setScale(Phaser.Math.FloatBetween(0.5, 1.4)).setAlpha(Phaser.Math.FloatBetween(0.2, 0.9));
        scene.tweens.add({
            targets: star, alpha: 0.1, duration: Phaser.Math.Between(900, 2600),
            yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2000), ease: 'Sine.easeInOut'
        });
    }
}

function drawMoon (scene: Phaser.Scene): void {
    const glow = scene.add.image(MOON.x, MOON.y, 'glow').setScale(2.4).setTint(0xfff1c4).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: glow, scale: 2.7, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const moon = scene.add.graphics();
    moon.fillStyle(0xfff1c4, 1).fillCircle(MOON.x, MOON.y, MOON.r);
    moon.fillStyle(0xe8d9a8, 1).fillCircle(MOON.x - 18, MOON.y - 10, 10).fillCircle(MOON.x + 16, MOON.y + 18, 7).fillCircle(MOON.x + 6, MOON.y - 24, 5);
}

/** The five-pointed star the king wants to draw, faint and breathing. */
function drawKingdomStar (scene: Phaser.Scene): void {
    const star = scene.add.graphics();
    const points: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        points.push(new Phaser.Math.Vector2(STAR_CENTER.x + Math.cos(a) * STAR_CENTER.r, STAR_CENTER.y + Math.sin(a) * STAR_CENTER.r));
    }
    star.lineStyle(3, 0xffe9a8, 1).strokePoints(points, true);
    star.setAlpha(0.08).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: star, alpha: 0.22, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

function drawHills (scene: Phaser.Scene): void {
    const hills = scene.add.graphics();
    hills.fillStyle(FAR_HILL, 1);
    hills.fillPoints(hillPoints(HORIZON_Y - 40, 60, 0.004, 0), true);
    hills.fillStyle(NEAR_HILL, 1);
    hills.fillPoints(hillPoints(GROUND_Y - 70, 40, 0.007, 2), true);
}

/** A closed outline of rolling hills down to the bottom of the screen. */
function hillPoints (baseY: number, height: number, freq: number, phase: number): Phaser.Math.Vector2[] {
    const points = [new Phaser.Math.Vector2(0, GAME_HEIGHT)];
    for (let x = 0; x <= GAME_WIDTH; x += 40) {
        points.push(new Phaser.Math.Vector2(x, baseY - Math.sin(x * freq + phase) * height - Math.sin(x * freq * 2.3) * height * 0.3));
    }
    points.push(new Phaser.Math.Vector2(GAME_WIDTH, GAME_HEIGHT));
    return points;
}

/** The king's castle on the far hill, with windows that flicker. */
function drawCastle (scene: Phaser.Scene): void {
    const g = scene.add.graphics().fillStyle(CASTLE, 1);
    const base = HORIZON_Y - 60;
    g.fillRect(150, base - 120, 230, 200);
    [[130, 70, 190], [235, 60, 250], [360, 70, 200]].forEach(([x, w, h]) => {
        g.fillRect(x, base - h + 20, w, h + 60);
        g.fillTriangle(x - 10, base - h + 20, x + w + 10, base - h + 20, x + w / 2, base - h - 40);
        for (let t = 0; t < w; t += 16) {
            g.fillRect(x + t, base - h + 10, 10, 12);
        }
    });
    [[160, 380], [258, 300], [282, 300], [385, 360], [200, 430], [330, 430]].forEach(([x, y]) => {
        const light = scene.add.rectangle(x, y, 10, 16, WINDOW).setOrigin(0, 0);
        scene.tweens.add({ targets: light, alpha: 0.35, duration: Phaser.Math.Between(300, 900), yoyo: true, repeat: -1,
            delay: Phaser.Math.Between(0, 1500), repeatDelay: Phaser.Math.Between(400, 3000) });
    });
}

function drawFireflies (scene: Phaser.Scene): void {
    scene.add.particles(GAME_WIDTH / 2, GROUND_Y - 40, 'spark', {
        x: { min: -GAME_WIDTH / 2, max: GAME_WIDTH / 2 },
        y: { min: -60, max: 20 },
        speedY: { min: -18, max: -6 },
        speedX: { min: -8, max: 8 },
        lifespan: 4200,
        frequency: 220,
        scale: { start: 1.2, end: 0.3 },
        alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => Math.sin(t * Math.PI) },
        tint: 0xfff08a,
        blendMode: Phaser.BlendModes.ADD
    });
}

/**
 * The joke along the bottom: the angry mob chases the king across the screen,
 * then the king comes back chasing the mob, forever.
 */
function startParade (scene: Phaser.Scene): void {
    const runners = PARADE.map((id) => scene.add.sprite(0, GROUND_Y, walkSheet(id)).setOrigin(0.5, 1).setScale(PARADE_SCALE));
    let lapStart = scene.time.now;
    let toRight = true;
    const span = GAME_WIDTH + runners.length * PARADE_GAP + 200;

    const place = (): void => {
        const run = ((scene.time.now - lapStart) / 1000) * PARADE_SPEED;
        if (run > span) {
            lapStart = scene.time.now;
            toRight = !toRight;
            return;
        }
        runners.forEach((sprite, i) => {
            // Going right the king leads; coming back the king chases from behind.
            const order = toRight ? i : (i === 0 ? runners.length + 1 : i - 1);
            const x = toRight ? run - 100 - order * PARADE_GAP : GAME_WIDTH + 100 - run + order * PARADE_GAP;
            const id = PARADE[i];
            sprite.setPosition(x, GROUND_Y + (i % 2) * 6).setDepth(GROUND_Y + (i % 2) * 6);
            sprite.play(characters[id].animations[`walk-${toRight ? 'right' : 'left'}`].key, true);
        });
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, place);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, place));
}

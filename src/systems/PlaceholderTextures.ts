import type Phaser from 'phaser';

// Code-drawn stand-ins used until real pixel art is added to the project.
// They are baked into textures once at boot, so the game only uses cheap images.

const NPC_BODY = 0xe08a2e;
const HERO_BODY = 0xcf3f3f;
const BOLT_COLOR = 0x4fd8e8;
const FLOOR_BASE = 0x1e3b26;
const FLOOR_DOT = 0x2a5535;
const WALL_BORDER = 0x4f4f4f;
const WALL_FILL = 0x8d8d8d;
const HEART_COLOR = 0xd94a4a;
const FLOWER_COLOR = 0xf2d24c;
const CANOPY_COLOR = 0x2f6b34;
const ORB_COLOR = 0x7fd4ff;
const ORB_CORE = 0xe8f8ff;
const EMBER_COLOR = 0xff7a2e;
const EMBER_CORE = 0xffe08a;

const HEART_ROWS = [
    '........',
    '.XX..XX.',
    'XXXXXXXX',
    'XXXXXXXX',
    '.XXXXXX.',
    '..XXXX..',
    '...XX...',
    '........'
];

const BOLT_ROWS = [
    '..XX..',
    '.XXXX.',
    'XXXXXX',
    'XXXXXX',
    '.XXXX.',
    '..XX..'
];

type TexturePainter = (graphics: Phaser.GameObjects.Graphics) => void;

/**
 * Generates every temporary sprite texture by code. Called once by BootScene.
 * The keys and sizes match the placeholder table in the Phase 1 plan.
 */
export function createPlaceholderTextures (scene: Phaser.Scene): void {
    // Fallback for an NPC id that has no character sheet yet (see Npc.ts).
    addTexture(scene, 'npc', 12, 14, (graphics) => {
        graphics.fillStyle(NPC_BODY, 1);
        graphics.fillRect(0, 0, 12, 14);
    });

    addTexture(scene, 'hero', 14, 16, (graphics) => {
        graphics.fillStyle(HERO_BODY, 1);
        graphics.fillRect(0, 0, 14, 16);
    });

    addTexture(scene, 'bolt', 6, 6, (graphics) => {
        drawPixelRows(graphics, BOLT_ROWS, BOLT_COLOR);
    });

    // Hero projectiles (Phase 3): a water orb and a shockwave ember.
    addTexture(scene, 'enemy_orb', 8, 8, (graphics) => {
        graphics.fillStyle(ORB_COLOR, 1).fillCircle(4, 4, 4);
        graphics.fillStyle(ORB_CORE, 1).fillCircle(3, 3, 1.5);
    });
    addTexture(scene, 'enemy_ember', 8, 8, (graphics) => {
        graphics.fillStyle(EMBER_COLOR, 1).fillCircle(4, 4, 4);
        graphics.fillStyle(EMBER_CORE, 1).fillCircle(4, 4, 2);
    });

    addTexture(scene, 'floor', 16, 16, (graphics) => {
        graphics.fillStyle(FLOOR_BASE, 1);
        graphics.fillRect(0, 0, 16, 16);
        // A slightly lighter dot so a tiled floor still reads as tiles.
        graphics.fillStyle(FLOOR_DOT, 1);
        graphics.fillRect(7, 7, 2, 2);
    });

    addTexture(scene, 'wall', 16, 16, (graphics) => {
        graphics.fillStyle(WALL_BORDER, 1);
        graphics.fillRect(0, 0, 16, 16);
        graphics.fillStyle(WALL_FILL, 1);
        graphics.fillRect(1, 1, 14, 14);
    });

    // A 4-tile tileset for the Tiled test map (public/assets/test/): floor,
    // wall, a flower for `decor` and a canopy for `above`.
    addTexture(scene, 'placeholder_tiles', 64, 16, (graphics) => {
        graphics.fillStyle(FLOOR_BASE, 1);
        graphics.fillRect(0, 0, 16, 16);
        graphics.fillStyle(WALL_BORDER, 1);
        graphics.fillRect(16, 0, 16, 16);
        graphics.fillStyle(WALL_FILL, 1);
        graphics.fillRect(17, 1, 14, 14);
        graphics.fillStyle(FLOWER_COLOR, 1);
        graphics.fillRect(38, 6, 4, 4);
        graphics.fillStyle(CANOPY_COLOR, 1);
        graphics.fillRect(48, 0, 16, 16);
    });

    addTexture(scene, 'heart_full', 8, 8, (graphics) => {
        drawPixelRows(graphics, HEART_ROWS, HEART_COLOR);
    });

    addTexture(scene, 'heart_empty', 8, 8, (graphics) => {
        drawHeartOutline(graphics);
    });

    createAdventureTextures(scene);
}

/** Phase 5 stand-ins: coin, spark, orbiting soul, rune, power-card gem. */
function createAdventureTextures (scene: Phaser.Scene): void {
    addTexture(scene, 'coin', 6, 6, (g) => {
        g.fillStyle(0xb8860b, 1).fillCircle(3, 3, 3);
        g.fillStyle(0xffd75e, 1).fillCircle(3, 3, 2.2);
        g.fillStyle(0xfff4c2, 1).fillRect(2, 1, 1, 2);
    });
    addTexture(scene, 'spark', 4, 4, (g) => {
        g.fillStyle(0xffffff, 1).fillRect(1, 0, 2, 4).fillRect(0, 1, 4, 2);
    });
    addTexture(scene, 'orbit_soul', 8, 8, (g) => {
        g.fillStyle(0x4fd8e8, 0.5).fillCircle(4, 4, 4);
        g.fillStyle(0xe8fbff, 1).fillCircle(4, 4, 2);
    });
    addTexture(scene, 'rune', 12, 12, (g) => {
        g.fillStyle(0x2a2238, 1).fillCircle(6, 6, 6);
        g.lineStyle(1, 0xffffff, 1).strokeCircle(6, 6, 5);
        g.fillStyle(0xffffff, 1).fillTriangle(6, 2, 9, 8, 3, 8).fillRect(5, 8, 2, 2);
    });
    // Big soft dot for the title backdrop's stars and moon glow.
    addTexture(scene, 'glow', 128, 128, (g) => {
        for (let r = 64; r > 0; r -= 1) {
            g.fillStyle(0xffffff, 0.012).fillCircle(64, 64, r);
        }
    });
}

function addTexture (
    scene: Phaser.Scene,
    key: string,
    width: number,
    height: number,
    paint: TexturePainter
): void {
    // A scene restart would otherwise try to create the same key twice.
    if (scene.textures.exists(key)) {
        return;
    }

    const graphics = scene.make.graphics();
    paint(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
}

function drawPixelRows (
    graphics: Phaser.GameObjects.Graphics,
    rows: readonly string[],
    color: number
): void {
    graphics.fillStyle(color, 1);
    rows.forEach((row, y) => {
        row.split('').forEach((pixel, x) => {
            if (pixel === 'X') {
                graphics.fillRect(x, y, 1, 1);
            }
        });
    });
}

function drawHeartOutline (graphics: Phaser.GameObjects.Graphics): void {
    graphics.fillStyle(HEART_COLOR, 1);
    HEART_ROWS.forEach((row, y) => {
        row.split('').forEach((pixel, x) => {
            if (pixel === 'X' && isHeartEdge(x, y)) {
                graphics.fillRect(x, y, 1, 1);
            }
        });
    });
}

function isHeartEdge (x: number, y: number): boolean {
    return !isHeartPixel(x - 1, y)
        || !isHeartPixel(x + 1, y)
        || !isHeartPixel(x, y - 1)
        || !isHeartPixel(x, y + 1);
}

function isHeartPixel (x: number, y: number): boolean {
    const row = HEART_ROWS[y];
    return row !== undefined && row[x] === 'X';
}

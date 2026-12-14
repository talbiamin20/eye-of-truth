import Phaser from 'phaser';

/** Which little picture a power card shows; drawn in code, no image files. */
export type PowerIcon =
    'bolts' | 'cup' | 'crown' | 'slipper' | 'spear' | 'heart' | 'orbit' | 'magnet' | 'orb' | 'dash'
    | 'thunder' | 'spirits' | 'spinner' | 'shield';

const INK = 0x1a1226;
const WHITE = 0xffffff;
const GOLD = 0xffd75e;

/** Draws `icon` centred on (0, 0), about 64 pixels across, into `g`. */
export function drawPowerIcon (g: Phaser.GameObjects.Graphics, icon: PowerIcon, color: number): void {
    DRAW[icon](g, color);
}

const DRAW: Record<PowerIcon, (g: Phaser.GameObjects.Graphics, color: number) => void> = {
    bolts: (g, c) => {
        for (const angle of [-0.45, 0, 0.45]) {
            const dx = Math.sin(angle);
            const dy = -Math.cos(angle);
            g.lineStyle(5, c, 1).lineBetween(-dx * 18, -dy * 18 + 8, dx * 22, dy * 22 + 8);
            g.fillStyle(WHITE, 1).fillCircle(dx * 24, dy * 24 + 8, 6);
        }
    },
    cup: (g, c) => {
        g.fillStyle(c, 1).fillRoundedRect(-18, -6, 30, 30, 6);
        g.lineStyle(5, c, 1).strokeCircle(16, 8, 8);
        g.fillStyle(0x3b2416, 1).fillRect(-14, -2, 22, 6);
        g.lineStyle(3, WHITE, 0.8);
        for (const x of [-10, -2, 6]) {
            g.lineBetween(x, -12, x + 3, -18).lineBetween(x + 3, -18, x, -24).lineBetween(x, -24, x + 3, -30);
        }
    },
    crown: (g, c) => {
        g.fillStyle(c, 1).fillPoints([
            new Phaser.Math.Vector2(-26, 14), new Phaser.Math.Vector2(-26, -14), new Phaser.Math.Vector2(-13, 0),
            new Phaser.Math.Vector2(0, -22), new Phaser.Math.Vector2(13, 0), new Phaser.Math.Vector2(26, -14),
            new Phaser.Math.Vector2(26, 14)
        ], true);
        g.fillStyle(GOLD, 1).fillRect(-26, 10, 52, 8);
        g.fillStyle(WHITE, 1).fillCircle(0, -22, 4).fillCircle(-26, -14, 3).fillCircle(26, -14, 3);
    },
    slipper: (g, c) => {
        g.fillStyle(c, 1).fillEllipse(4, 8, 44, 20);
        g.fillStyle(c, 1).fillCircle(-12, -2, 11);
        g.fillStyle(WHITE, 0.9).fillCircle(-12, -6, 4);
        g.lineStyle(4, WHITE, 0.7).lineBetween(-34, -8, -24, -8).lineBetween(-36, 2, -26, 2).lineBetween(-34, 12, -24, 12);
    },
    spear: (g, c) => {
        g.lineStyle(3, WHITE, 0.6).strokeCircle(-8, 0, 9).strokeCircle(10, 0, 9);
        g.lineStyle(5, c, 1).lineBetween(-30, 0, 22, 0);
        g.fillStyle(c, 1).fillTriangle(20, -10, 20, 10, 34, 0);
    },
    heart: (g, c) => {
        g.fillStyle(c, 1).fillCircle(-11, -6, 13).fillCircle(11, -6, 13).fillTriangle(-23, 0, 23, 0, 0, 24);
        g.fillStyle(WHITE, 0.7).fillCircle(-14, -10, 4);
    },
    orbit: (g, c) => {
        g.lineStyle(3, c, 0.7).strokeCircle(0, 0, 24);
        g.fillStyle(GOLD, 1).fillCircle(0, 0, 9);
        for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
            g.fillStyle(c, 1).fillCircle(Math.cos(a) * 24, Math.sin(a) * 24, 7);
        }
    },
    magnet: (g, c) => {
        g.lineStyle(12, c, 1).beginPath().arc(0, -2, 16, Math.PI, 0, true).strokePath();
        g.fillStyle(c, 1).fillRect(-22, -4, 12, 14).fillRect(10, -4, 12, 14);
        g.fillStyle(WHITE, 1).fillRect(-22, 10, 12, 8).fillRect(10, 10, 12, 8);
        g.fillStyle(GOLD, 1).fillCircle(0, 26, 7);
        g.fillStyle(INK, 0.5).fillCircle(0, 26, 3);
    },
    orb: (g, c) => {
        g.fillStyle(c, 0.35).fillCircle(4, 0, 26);
        g.fillStyle(c, 1).fillCircle(4, 0, 18);
        g.fillStyle(WHITE, 0.7).fillCircle(-2, -6, 6);
        g.fillStyle(c, 1).fillCircle(-24, 14, 6);
    },
    dash: (g, c) => {
        for (const x of [-14, 4]) {
            g.fillStyle(c, 1).fillTriangle(x, -20, x + 18, 0, x, 20);
            g.fillStyle(INK, 1).fillTriangle(x - 2, -10, x + 8, 0, x - 2, 10);
        }
        g.lineStyle(3, WHITE, 0.7).lineBetween(-34, -10, -22, -10).lineBetween(-36, 0, -22, 0).lineBetween(-34, 10, -22, 10);
    },
    thunder: (g, c) => {
        g.fillStyle(0x6a7a9a, 1).fillCircle(-12, -18, 12).fillCircle(6, -20, 14).fillCircle(20, -14, 10);
        g.fillStyle(c, 1).fillPoints([
            new Phaser.Math.Vector2(2, -10), new Phaser.Math.Vector2(-10, 8), new Phaser.Math.Vector2(0, 8),
            new Phaser.Math.Vector2(-6, 28), new Phaser.Math.Vector2(12, 2), new Phaser.Math.Vector2(2, 2),
            new Phaser.Math.Vector2(10, -10)
        ], true);
        g.fillStyle(WHITE, 0.8).fillCircle(-14, -22, 4);
    },
    spirits: (g, c) => {
        for (const x of [-15, 15]) {
            g.fillStyle(c, 0.35).fillCircle(x, -2, 16);
            g.fillStyle(c, 1).fillCircle(x, -6, 10).fillTriangle(x - 10, -4, x + 10, -4, x, 22);
            g.fillStyle(INK, 1).fillCircle(x - 4, -8, 2).fillCircle(x + 4, -8, 2);
        }
        g.lineStyle(4, GOLD, 1).lineBetween(-4, 24, 4, -26);
    },
    spinner: (g, c) => {
        g.lineStyle(3, c, 0.5).strokeCircle(0, 0, 26);
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            const x = Math.cos(a) * 24;
            const y = Math.sin(a) * 24;
            g.lineStyle(5, c, 1).lineBetween(Math.cos(a) * 8, Math.sin(a) * 8, x, y);
            g.fillStyle(WHITE, 1).fillCircle(x, y, 4);
        }
        g.fillStyle(GOLD, 1).fillCircle(0, 0, 8);
    },
    shield: (g, c) => {
        g.fillStyle(c, 1).fillPoints([
            new Phaser.Math.Vector2(-22, -24), new Phaser.Math.Vector2(22, -24), new Phaser.Math.Vector2(22, 0),
            new Phaser.Math.Vector2(0, 28), new Phaser.Math.Vector2(-22, 0)
        ], true);
        g.fillStyle(GOLD, 1).fillRect(-3, -20, 6, 38).fillRect(-18, -8, 36, 6);
        g.fillStyle(WHITE, 0.6).fillCircle(-12, -14, 4);
    }
};

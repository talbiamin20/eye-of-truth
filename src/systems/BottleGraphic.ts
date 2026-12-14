import Phaser from 'phaser';

// Code-drawn bottle (the team's hand-drawn bottle is not in the repo). Shape in
// "units": the bottle is 10 units wide and 16 tall, neck 4 wide and 4 tall.
const WIDTH = 10;
const HEIGHT = 16;
const NECK_W = 4;
const NECK_H = 4;
const GLASS_COLOR = 0xcfe6ff;
const GLASS_ALPHA = 0.18;
const OUTLINE_COLOR = 0xe8f4ff;
const LIGHT_COLOR = 0xfff2c4;
const GLOW_COLOR = 0xfff2c4;
const GLOW_MAX_ALPHA = 0.35;
const CORK_COLOR = 0x8a6a3a;

/**
 * The glass bottle on the king's belt. It fills with soft light as points are
 * lit (the HUD and the map) and is drunk in the ending. Position is the
 * bottom centre; `unit` is the size of one shape unit in pixels.
 */
export class BottleGraphic {
    private readonly glow: Phaser.GameObjects.Arc;
    private readonly graphics: Phaser.GameObjects.Graphics;
    private readonly unit: number;
    private fill = 0;
    private glowStrength = 1;

    constructor (scene: Phaser.Scene, x: number, y: number, unit: number) {
        this.unit = unit;
        this.glow = scene.add.circle(x, y - (HEIGHT - NECK_H) * unit / 2, WIDTH * unit, GLOW_COLOR, 0);
        this.graphics = scene.add.graphics({ x, y });
        this.draw();
    }

    /** 0 = empty, 1 = full. */
    setFill (ratio: number): this {
        this.fill = Phaser.Math.Clamp(ratio, 0, 1);
        this.draw();
        return this;
    }

    getFill (): number {
        return this.fill;
    }

    /** How strongly the light glows around the bottle, 0 to 1 (times the fill). */
    setGlow (strength: number): this {
        this.glowStrength = Phaser.Math.Clamp(strength, 0, 1);
        this.draw();
        return this;
    }

    setDepth (depth: number): this {
        this.glow.setDepth(depth);
        this.graphics.setDepth(depth);
        return this;
    }

    setVisible (visible: boolean): this {
        this.glow.setVisible(visible);
        this.graphics.setVisible(visible);
        return this;
    }

    private draw (): void {
        const u = this.unit;
        const g = this.graphics.clear();
        const left = -WIDTH * u / 2;
        const bodyTop = -(HEIGHT - NECK_H) * u;
        const bodyH = (HEIGHT - NECK_H) * u;
        const neckLeft = -NECK_W * u / 2;
        const neckTop = -HEIGHT * u;

        g.fillStyle(GLASS_COLOR, GLASS_ALPHA);
        g.fillRect(left, bodyTop, WIDTH * u, bodyH);
        g.fillRect(neckLeft, neckTop, NECK_W * u, NECK_H * u);

        if (this.fill > 0) {
            const lightH = bodyH * this.fill;
            g.fillStyle(LIGHT_COLOR, 1);
            g.fillRect(left, -lightH, WIDTH * u, lightH);
        }

        g.lineStyle(Math.max(1, u / 2), OUTLINE_COLOR, 1);
        g.strokeRect(left, bodyTop, WIDTH * u, bodyH);
        g.strokeRect(neckLeft, neckTop, NECK_W * u, NECK_H * u);
        g.fillStyle(CORK_COLOR, 1);
        g.fillRect(neckLeft, neckTop - u, NECK_W * u, u);

        this.glow.setFillStyle(GLOW_COLOR, GLOW_MAX_ALPHA * this.fill * this.glowStrength);
    }
}

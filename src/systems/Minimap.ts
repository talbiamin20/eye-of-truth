import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, MINIMAP_REFRESH_MS, TILE_SIZE } from '../config';
import type { Hero } from '../entities/Hero';
import type { King } from '../entities/King';
import type { Npc } from '../entities/Npc';
import type { EnemyPool } from './EnemyPool';
import type { StageWalls } from './StageLoader';

/** What the Stage hands the UI so the minimap can draw it (phase 6). */
export type MinimapSource = {
    widthTiles: number;
    heightTiles: number;
    walls: StageWalls;
    king: King;
    npcs: readonly Npc[];
    enemies: EnemyPool;
    hero: Hero | null;
    /** The closed gate, while it is closed. */
    blockers: readonly Phaser.GameObjects.GameObject[];
};

// Screen pixels (UI scene, zoom 1).
const MAX_W = 300;
const MAX_H = 130;
const MARGIN = 16;
const FRAME = 4;
const FLOOR = 0x3c5a34;
const WALL = 0x1a2416;
/** The baked frame, floor and walls (one texture per stage start). */
const BASE_TEXTURE = 'minimap-base';

/**
 * A small map of the whole stage in the bottom-right corner: floor and walls
 * drawn once, then dots for the king (gold), enemies (red), people (green),
 * the hero (purple) and the closed gate (orange), refreshed a few times a second.
 */
export class Minimap {
    private readonly source: MinimapSource;
    private readonly dots: Phaser.GameObjects.Graphics;
    private readonly base: Phaser.GameObjects.Image;
    private readonly scale: number;
    private readonly left: number;
    private readonly top: number;
    private refreshMs = 0;

    constructor (scene: Phaser.Scene, source: MinimapSource) {
        this.source = source;
        this.scale = Math.max(1, Math.floor(Math.min(MAX_W / source.widthTiles, MAX_H / source.heightTiles) * 2) / 2);
        const w = source.widthTiles * this.scale;
        const h = source.heightTiles * this.scale;
        this.left = GAME_WIDTH - MARGIN - w;
        this.top = GAME_HEIGHT - MARGIN - h;

        // Frame, floor and walls never change: they are drawn once and baked into
        // a texture, so the UI does not redraw hundreds of wall runs every frame.
        const pad = FRAME * 2;
        const g = scene.add.graphics();
        g.fillStyle(0x000000, 0.55).fillRoundedRect(1, 1, w + FRAME * 4 - 2, h + FRAME * 4 - 2, 8);
        g.lineStyle(2, 0xffd75e, 0.9).strokeRoundedRect(1, 1, w + FRAME * 4 - 2, h + FRAME * 4 - 2, 8);
        g.fillStyle(FLOOR, 0.95).fillRect(pad, pad, w, h);
        this.drawWalls(g, pad, pad);
        if (scene.textures.exists(BASE_TEXTURE)) {
            scene.textures.remove(BASE_TEXTURE);
        }
        g.generateTexture(BASE_TEXTURE, w + FRAME * 4, h + FRAME * 4);
        g.destroy();
        this.base = scene.add.image(this.left - pad, this.top - pad, BASE_TEXTURE).setOrigin(0);
        this.dots = scene.add.graphics();
    }

    /** Hidden while a dialogue box covers the bottom of the screen. */
    setVisible (visible: boolean): void {
        this.base.setVisible(visible);
        this.dots.setVisible(visible);
    }

    update (delta: number): void {
        this.refreshMs -= delta;
        if (this.refreshMs > 0) {
            return;
        }
        this.refreshMs = MINIMAP_REFRESH_MS;
        const g = this.dots.clear();
        const { king, npcs, enemies, hero, blockers } = this.source;
        for (const blocker of blockers) {
            const gate = blocker as Phaser.GameObjects.Rectangle;
            const body = gate.body as Phaser.Physics.Arcade.StaticBody | null;
            if (gate.active && body?.enable) {
                g.fillStyle(0xff9a3c, 1).fillRect(this.x(gate.x - gate.width / 2), this.y(gate.y - gate.height / 2),
                    Math.max(2, (gate.width / TILE_SIZE) * this.scale), Math.max(2, (gate.height / TILE_SIZE) * this.scale));
            }
        }
        g.fillStyle(0x7be07b, 1);
        npcs.forEach((npc) => g.fillCircle(this.x(npc.x), this.y(npc.y), 2.5));
        g.fillStyle(0xff4a4a, 1);
        enemies.forEachAlive((enemy) => g.fillCircle(this.x(enemy.x), this.y(enemy.y), 2));
        if (hero?.active) {
            g.fillStyle(0xc77dff, 1).fillCircle(this.x(hero.x), this.y(hero.y), 3.5);
        }
        g.fillStyle(0x1a1226, 1).fillCircle(this.x(king.x), this.y(king.y), 4.5);
        g.fillStyle(0xffd75e, 1).fillCircle(this.x(king.x), this.y(king.y), 3.5);
    }

    private x (worldX: number): number {
        return this.left + (worldX / TILE_SIZE) * this.scale;
    }

    private y (worldY: number): number {
        return this.top + (worldY / TILE_SIZE) * this.scale;
    }

    /** Wall tiles of a Tiled stage, or the wall bodies of a code-drawn one, in runs per row, from (ox, oy). */
    private drawWalls (g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
        g.fillStyle(WALL, 1);
        const walls = this.source.walls;
        if (walls instanceof Phaser.Tilemaps.TilemapLayer) {
            for (let ty = 0; ty < this.source.heightTiles; ty++) {
                let run = -1;
                for (let tx = 0; tx <= this.source.widthTiles; tx++) {
                    const solid = tx < this.source.widthTiles && walls.getTileAt(tx, ty)?.collides === true;
                    if (solid && run < 0) {
                        run = tx;
                    } else if (!solid && run >= 0) {
                        g.fillRect(ox + run * this.scale, oy + ty * this.scale, (tx - run) * this.scale, this.scale);
                        run = -1;
                    }
                }
            }
            return;
        }
        for (const child of walls.getChildren()) {
            const body = (child as Phaser.GameObjects.Rectangle).body as Phaser.Physics.Arcade.StaticBody | null;
            if (body) {
                g.fillRect(ox + (body.x / TILE_SIZE) * this.scale, oy + (body.y / TILE_SIZE) * this.scale,
                    (body.width / TILE_SIZE) * this.scale, (body.height / TILE_SIZE) * this.scale);
            }
        }
    }
}

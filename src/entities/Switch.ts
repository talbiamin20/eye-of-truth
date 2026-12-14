import Phaser from 'phaser';

// Code-drawn placeholder: a stone floor plate with a coloured rune in the
// middle. Each switch id has its own rune colour so the order can be learned.
const PLATE_COLOR = 0x3a3f4a;
const PLATE_STROKE = 0x6d7585;
const PLATE_SIZE = 12;
const RUNE_RADIUS = 3;
const RUNE_DIM_ALPHA = 0.35;
const LIT_GLOW_RADIUS = 8;
const LIT_GLOW_ALPHA = 0.4;
const WRONG_COLOR = 0xd94a4a;
const DEFAULT_RUNE_COLOR = 0xffffff;
/** On the floor: above the ground tiles, below every character. */
const FLOOR_DEPTH = 1;

/** Rune colour per switch id; an unknown id is white. */
const RUNE_COLORS: Record<string, number> = {
    moon: 0xcfd8ff,
    wave: 0x4fd8e8,
    star: 0xffe066
};

/**
 * One floor switch of a switch puzzle. It only draws itself; SwitchPuzzle
 * decides when it is pressed, lit, or reset.
 */
export class Switch {
    readonly id: string;
    readonly x: number;
    readonly y: number;

    private readonly plate: Phaser.GameObjects.Rectangle;
    private readonly rune: Phaser.GameObjects.Arc;
    private readonly glow: Phaser.GameObjects.Arc;
    private readonly runeColor: number;

    constructor (scene: Phaser.Scene, id: string, x: number, y: number) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.runeColor = RUNE_COLORS[id] ?? DEFAULT_RUNE_COLOR;

        this.glow = scene.add.circle(x, y, LIT_GLOW_RADIUS, this.runeColor, LIT_GLOW_ALPHA)
            .setDepth(FLOOR_DEPTH)
            .setVisible(false);
        this.plate = scene.add.rectangle(x, y, PLATE_SIZE, PLATE_SIZE, PLATE_COLOR)
            .setStrokeStyle(1, PLATE_STROKE)
            .setDepth(FLOOR_DEPTH);
        this.rune = scene.add.circle(x, y, RUNE_RADIUS, this.runeColor, RUNE_DIM_ALPHA)
            .setDepth(FLOOR_DEPTH);
    }

    setLit (lit: boolean): void {
        this.glow.setVisible(lit);
        this.rune.setFillStyle(this.runeColor, lit ? 1 : RUNE_DIM_ALPHA);
    }

    /** A wrong press: red for a moment (SwitchPuzzle calls setLit(false) after). */
    showWrong (): void {
        this.glow.setVisible(false);
        this.rune.setFillStyle(WRONG_COLOR, 1);
        this.plate.setStrokeStyle(1, WRONG_COLOR);
    }

    clearWrong (): void {
        this.plate.setStrokeStyle(1, PLATE_STROKE);
        this.setLit(false);
    }
}

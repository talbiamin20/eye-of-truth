import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';

// Screen pixels: the UI scene runs at zoom 1, so these are not world units.
const BAR_WIDTH = 320;
const BAR_HEIGHT = 14;
const BAR_Y = 28;
const BAR_BACK_COLOR = 0x000000;
const BAR_FILL_COLOR = 0xd94a4a;
const BAR_BORDER_COLOR = 0xffffff;
const BAR_BACK_ALPHA = 0.7;
const BAR_BORDER_WIDTH = 2;

/**
 * The hero's health, at the top centre of the screen. It appears with the first
 * health announcement (the fight has started) and disappears when the hero is
 * defeated. Code-drawn placeholder until real UI art exists.
 */
export class HeroHealthBar {
    private readonly frame: Phaser.GameObjects.Rectangle;
    private readonly fill: Phaser.GameObjects.Rectangle;
    /** Left edge of the bar, so the fill grows to the right from a fixed point. */
    private readonly left = (GAME_WIDTH - BAR_WIDTH) / 2;

    constructor (scene: Phaser.Scene) {
        this.frame = scene.add
            .rectangle(GAME_WIDTH / 2, BAR_Y, BAR_WIDTH + BAR_BORDER_WIDTH * 2, BAR_HEIGHT + BAR_BORDER_WIDTH * 2, BAR_BACK_COLOR, BAR_BACK_ALPHA)
            .setStrokeStyle(BAR_BORDER_WIDTH, BAR_BORDER_COLOR)
            .setVisible(false);

        this.fill = scene.add
            .rectangle(this.left, BAR_Y, BAR_WIDTH, BAR_HEIGHT, BAR_FILL_COLOR)
            .setOrigin(0, 0.5)
            .setVisible(false);
    }

    /** Draws the bar for `current` of `max` and shows it. */
    set (current: number, max: number): void {
        const ratio = max > 0 ? Phaser.Math.Clamp(current / max, 0, 1) : 0;

        this.fill.setSize(BAR_WIDTH * ratio, BAR_HEIGHT);
        this.fill.setVisible(ratio > 0);
        this.frame.setVisible(true);
    }

    hide (): void {
        this.frame.setVisible(false);
        this.fill.setVisible(false);
    }
}

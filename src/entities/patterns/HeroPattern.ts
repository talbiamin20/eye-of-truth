import type Phaser from 'phaser';

/**
 * What an attack pattern may do to its hero: move it and make it blink. Keeping
 * the contract this small lets a pattern stay a plain class with no import of
 * Hero, so Hero can own the pattern without a circular import.
 */
export type PatternHero = Phaser.Physics.Arcade.Sprite;

/** The king, as far as a pattern is concerned: a point to attack. */
export type PatternTarget = {
    x: number;
    y: number;
};

/** What a pattern may fire: the stage's enemy projectile pool. */
export type PatternProjectiles = {
    fire (x: number, y: number, vx: number, vy: number, lifetimeMs: number, textureKey: string, homing?: boolean): void;
};

/**
 * Everything a pattern may use besides its hero and target. Given once when
 * the pattern is made, so patterns never import scenes.
 */
export type PatternContext = {
    projectiles: PatternProjectiles;
    /** World-space drawing for warnings (aim lines, ground circles). */
    telegraph: Phaser.GameObjects.Graphics;
    /** The hero's health as a share of its maximum, 0 to 1. */
    hpRatio: () => number;
};

/**
 * One hero's way of attacking. Selected by the `pattern` id in heroes data and
 * created fresh for every fight, so it holds no state that could survive a
 * scene restart.
 */
export type HeroPattern = {
    /** Called every frame while the fight is on. `delta` is in ms. */
    update (delta: number, hero: PatternHero, target: PatternTarget): void;
    /** Back to the first state, so a restarted fight starts clean. */
    reset (): void;
    /** Whole attack loops finished since the last reset (CombinedPattern reads it). */
    readonly cycles: number;
    /** Every rest time is multiplied by this (Cassian's second phase shortens them). */
    restScale: number;
};

/** On/off blink used by every telegraph: full alpha, then faint, every `beatMs`. */
export function blinkAlpha (elapsed: number, beatMs: number, faintAlpha: number): number {
    return Math.floor(elapsed / beatMs) % 2 === 0 ? 1 : faintAlpha;
}

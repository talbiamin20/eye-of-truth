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
};

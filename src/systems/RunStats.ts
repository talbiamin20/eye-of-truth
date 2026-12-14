import {
    BOLT_INTERVAL_MS,
    COIN_MAGNET_RANGE,
    DASH_COOLDOWN_MS
} from '../config';

/**
 * What the king's powers add up to in the current stage. A new instance is made
 * at every stage start (and retry), so powers never leak into the next stage.
 * Powers change it through `applyPower` (src/data/powers.ts); everything that
 * reads it (bolts, king, orbiting souls, coins) reads it every time.
 */
export class RunStats {
    boltIntervalMs = BOLT_INTERVAL_MS;
    boltsPerShot = 1;
    bonusDamage = 0;
    /** Enemies a bolt flies through before it is spent. */
    pierce = 0;
    boltScale = 1;
    speedMult = 1;
    magnetRange = COIN_MAGNET_RANGE;
    orbiters = 0;
    dashCooldownMs = DASH_COOLDOWN_MS;
    /** Picks of the phase 6 powers: thunder, fighting spirits, blade whirl, shield. */
    thunder = 0;
    spirits = 0;
    spinner = 0;
    shield = 0;
    /** Scene time when the shield bubble is whole again. */
    shieldReadyAt = 0;
    /** How many times each power was picked, by id. */
    readonly picks: Record<string, number> = {};

    timesPicked (id: string): number {
        return this.picks[id] ?? 0;
    }
}

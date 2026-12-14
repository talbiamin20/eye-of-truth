import Phaser from 'phaser';
import {
    POWER_FIRE_RATE_MULT,
    POWER_MAGNET_MULT,
    POWER_SIZE_MULT,
    POWER_SPEED_MULT
} from '../config';
import type { PowerIcon } from '../systems/PowerIcons';
import type { RunStats } from '../systems/RunStats';

/**
 * One power the king can pick at a level-up. Name and description are I18n
 * keys; `apply` changes the stage's RunStats. `heal` is special: the scene
 * restores hearts when it sees it (the king owns his hearts, not the stats).
 */
export type PowerDef = {
    id: string;
    nameKey: string;
    descKey: string;
    /** Card colour; drawn in code. */
    color: number;
    /** The picture on the card, drawn in code. */
    icon: PowerIcon;
    /** How many times it can be picked in one stage. */
    max: number;
    apply: (stats: RunStats) => void;
};

/** Dash cooldown after one Hasty Exit pick. Balance-adjacent but a power rule. */
const DASH_COOLDOWN_MULT = 0.65;

export const POWERS: PowerDef[] = [
    { id: 'multishot', icon: 'bolts', nameKey: 'power.multishot.name', descKey: 'power.multishot.desc', color: 0xf2c14e, max: 3,
        apply: (s) => { s.boltsPerShot += 1; } },
    { id: 'rapid', icon: 'cup', nameKey: 'power.rapid.name', descKey: 'power.rapid.desc', color: 0xc8874a, max: 4,
        apply: (s) => { s.boltIntervalMs *= POWER_FIRE_RATE_MULT; } },
    { id: 'damage', icon: 'crown', nameKey: 'power.damage.name', descKey: 'power.damage.desc', color: 0xd94a4a, max: 3,
        apply: (s) => { s.bonusDamage += 1; } },
    { id: 'speed', icon: 'slipper', nameKey: 'power.speed.name', descKey: 'power.speed.desc', color: 0x9b6bd6, max: 3,
        apply: (s) => { s.speedMult *= POWER_SPEED_MULT; } },
    { id: 'pierce', icon: 'spear', nameKey: 'power.pierce.name', descKey: 'power.pierce.desc', color: 0x4fd8e8, max: 3,
        apply: (s) => { s.pierce += 1; } },
    { id: 'heal', icon: 'heart', nameKey: 'power.heal.name', descKey: 'power.heal.desc', color: 0xf07fa0, max: 99,
        apply: () => undefined },
    { id: 'orbit', icon: 'orbit', nameKey: 'power.orbit.name', descKey: 'power.orbit.desc', color: 0xbfe8ff, max: 4,
        apply: (s) => { s.orbiters += 1; } },
    { id: 'magnet', icon: 'magnet', nameKey: 'power.magnet.name', descKey: 'power.magnet.desc', color: 0xffd700, max: 1,
        apply: (s) => { s.magnetRange *= POWER_MAGNET_MULT; } },
    { id: 'size', icon: 'orb', nameKey: 'power.size.name', descKey: 'power.size.desc', color: 0x66c27a, max: 2,
        apply: (s) => { s.boltScale *= POWER_SIZE_MULT; } },
    { id: 'dash', icon: 'dash', nameKey: 'power.dash.name', descKey: 'power.dash.desc', color: 0x7a8cff, max: 1,
        apply: (s) => { s.dashCooldownMs *= DASH_COOLDOWN_MULT; } },
    // Phase 6, asked for by the human: thunder, two fighting spirits, a blade whirl, a shield.
    { id: 'thunder', icon: 'thunder', nameKey: 'power.thunder.name', descKey: 'power.thunder.desc', color: 0xfff27a, max: 3,
        apply: (s) => { s.thunder += 1; } },
    { id: 'spirits', icon: 'spirits', nameKey: 'power.spirits.name', descKey: 'power.spirits.desc', color: 0x8ff0c8, max: 2,
        apply: (s) => { s.spirits += 1; } },
    { id: 'spinner', icon: 'spinner', nameKey: 'power.spinner.name', descKey: 'power.spinner.desc', color: 0xe0e6f0, max: 3,
        apply: (s) => { s.spinner += 1; } },
    { id: 'shield', icon: 'shield', nameKey: 'power.shield.name', descKey: 'power.shield.desc', color: 0x6fb6ff, max: 3,
        apply: (s) => { s.shield += 1; s.shieldReadyAt = 0; } }
];

export function getPower (id: string): PowerDef {
    const power = POWERS.find((entry) => entry.id === id);
    if (!power) {
        throw new Error(`Unknown power "${id}"`);
    }
    return power;
}

/** Up to `count` different powers that can still be picked, in random order. */
export function rollPowers (stats: RunStats, count: number): string[] {
    const open = POWERS.filter((power) => stats.timesPicked(power.id) < power.max).map((power) => power.id);
    return Phaser.Utils.Array.Shuffle(open).slice(0, count);
}

/** Records the pick and changes the stats. */
export function applyPower (stats: RunStats, id: string): void {
    getPower(id).apply(stats);
    stats.picks[id] = stats.timesPicked(id) + 1;
}

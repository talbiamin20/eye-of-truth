# Phase 3 plan (track B): enemy projectiles and the four hero patterns

Branch: `heroes-patterns`, created from the current `phase-2-stage1` branch (it must already contain Task 2.4: `Hero`, `HeroPattern`, `ChargePattern`, `heroes.ts`, `HeroHealthBar`).
This track touches only hero files. Another person is changing the stage flow, menus and maps on `phase-2-stage1` at the same time, so stay inside the files named in each task. When `config.ts`, `heroes.ts` or `patterns/index.ts` conflict on merge, keep both sides (they are append-only lists).

Standard prompt for every task:

```
Read AGENTS.md and docs/plans/phase-3-heroes.md.
Do ONLY Task P.X. Then report: files changed, how to test, known problems.
```

Rules that still apply: one task = one commit, `npx tsc --noEmit` and the build pass, delta time only, no per-frame allocation, pooled projectiles, every balance number in `src/config.ts`, no hard-coded visible text, update `docs/PROGRESS.md` (max 5 lines per task) and `CREDITS.md` if an asset was added. Stop and report after 2 failed attempts.
Phaser 4 traps (see AGENTS.md): a collider with an array of targets flips the callback arguments, so make one collider per target; `setTintFill` does not exist, use `setTint().setTintMode(Phaser.TintModes.FILL)`.

## Task P.1 Enemy projectile pool, debug hero picker, all hero data

1. `src/entities/EnemyProjectilePool.ts`: a fixed-size pool like `SoulBoltPool` (all members made once at boot, no creation while playing). API: `fire(x, y, vx, vy, lifetimeMs, textureKey)`, `update(delta)`, `clear()`. Members hit by a wall are recycled. A member touching the king calls `king.takeDamage(ENEMY_PROJECTILE_DAMAGE)` and is recycled. Add a placeholder texture `enemy_orb` (8x8, code-drawn) in `PlaceholderTextures.ts`. The Stage scene creates the pool and passes it to patterns through the pattern context (extend the context type in `HeroPattern.ts`; do not import scenes in patterns).
2. `src/data/heroes.ts`: add entries `sylwen`, `grum`, `nerith`, `cassian` with `texture` (use `hero`), `hp`, `pattern` set to `charge` for now, `nameKey` (`name.sylwen`, ...), and the full `dialogue` from `docs/TEXTS.md` (keys `hero2.*` to `hero5.*`, speaker keys as in TEXTS.md). Do not edit the JSON text files.
3. Debug only: `?debug&hero=<id>` spawns that hero in the test room (`F` starts the fight, as it does now). A normal load is unchanged.

Config: `ENEMY_PROJECTILE_POOL_SIZE = 40`, `ENEMY_PROJECTILE_DAMAGE = 1`, `HERO_SYLWEN_HP = 14`, `HERO_GRUM_HP = 18`, `HERO_NERITH_HP = 16`, `HERO_CASSIAN_HP = 22`.
Done when: `?debug&hero=grum` shows Grum placeholder using the charge pattern; the pool is created once; the debug overlay shows the active enemy projectile count.

## Task P.2 Sylwen: aimed arrows (`aimed_arrow`)

`AimedArrowPattern` in `src/entities/patterns/`, registered in `index.ts`, and Sylwen's data switched to `aimed_arrow`.
Behavior loop: reposition (move away if the king is closer than `ARROW_KEEP_DISTANCE`, otherwise strafe sideways slowly) for `ARROW_MOVE_MS`, telegraph for `ARROW_TELEGRAPH_MS` (hero blinks and a thin line toward the king is drawn), then fire a burst of `ARROW_BURST_COUNT` projectiles, one every `ARROW_BURST_GAP_MS`, each aimed at the king's position at the moment it is fired. Then repeat. Contact with the hero still hurts.
Config: `ARROW_KEEP_DISTANCE = 70`, `ARROW_MOVE_MS = 1200`, `ARROW_TELEGRAPH_MS = 500`, `ARROW_BURST_COUNT = 3`, `ARROW_BURST_GAP_MS = 150`, `ARROW_SPEED = 140`, `ARROW_LIFETIME_MS = 2500`, `ARROW_STRAFE_SPEED = 40`.
Done when: `?debug&hero=sylwen` plays this loop and each arrow costs one heart with the 800 ms protection.

## Task P.3 Grum: shockwave rings (`shockwave`)

`ShockwavePattern`. Grum walks slowly toward the king (`SHOCK_WALK_SPEED`). Every `SHOCK_REST_MS` he stops, telegraphs for `SHOCK_TELEGRAPH_MS` (a growing circle on the ground, code-drawn), then emits `SHOCK_RING_COUNT` rings, one every `SHOCK_RING_GAP_MS`. A ring is `SHOCK_RING_PROJECTILES` projectiles shot outward at equal angles from Grum; every second ring is rotated by half a step so the gaps change. Rings use the enemy projectile pool.
Config: `SHOCK_WALK_SPEED = 30`, `SHOCK_REST_MS = 1800`, `SHOCK_TELEGRAPH_MS = 800`, `SHOCK_RING_COUNT = 2`, `SHOCK_RING_GAP_MS = 400`, `SHOCK_RING_PROJECTILES = 16`, `SHOCK_RING_SPEED = 90`, `SHOCK_RING_LIFETIME_MS = 2500`.
Done when: the gaps in the ring are big enough to walk through (check with `?debug` hitboxes) and the telegraph is readable.

## Task P.4 Nerith: water orbs (`water_orb`)

`WaterOrbPattern`. Nerith floats around the king at about `ORB_ORBIT_DISTANCE` (slow circling). Every `ORB_INTERVAL_MS` she telegraphs for `ORB_TELEGRAPH_MS` and fires one slow homing orb (turns toward the king with `ORB_TURN_RATE` degrees per second, disappears after `ORB_LIFETIME_MS`). Every `ORB_FAN_EVERY` shots she fires a fan of `ORB_FAN_COUNT` non-homing orbs instead.
The homing is done in `update`, using the delta time, without allocating objects; the orb is a pool member with an extra `homing` flag.
Config: `ORB_ORBIT_DISTANCE = 80`, `ORB_ORBIT_SPEED = 35`, `ORB_INTERVAL_MS = 1500`, `ORB_TELEGRAPH_MS = 400`, `ORB_SPEED = 70`, `ORB_TURN_RATE = 90`, `ORB_LIFETIME_MS = 3000`, `ORB_FAN_EVERY = 4`, `ORB_FAN_COUNT = 5`, `ORB_FAN_SPREAD_DEG = 60`.
Done when: orbs curve toward the king but can be outrun, and the fan has a safe gap.

## Task P.5 Cassian: combined pattern (`combined`)

`CombinedPattern` reuses the earlier patterns as building blocks in a loop: charge, then aimed arrows, then one shockwave ring, then repeat. Do not copy code: call the existing pattern classes. At or below `CASSIAN_PHASE2_HP_RATIO` of his hp, all his rest times are multiplied by `CASSIAN_PHASE2_SPEED_MULT` (shorter rests).
Config: `CASSIAN_PHASE2_HP_RATIO = 0.5`, `CASSIAN_PHASE2_REST_MULT = 0.7`.
Done when: `?debug&hero=cassian` cycles through the three attacks and speeds up at half hp.

## Task P.6 Balance pass (human present)

The human plays each hero with `?debug&hero=<id>` and gives the numbers to change. Target fight length for a skilled player: 20 to 40 seconds each, Cassian up to 60. Only edit `config.ts` in this task.

import Phaser from 'phaser';
import { AIM_ASSIST_DEG, AUTO_AIM_RANGE, POWER_HEAL_HEARTS } from '../config';
import type { EnemyDef } from '../data/enemies';
import { applyPower, rollPowers } from '../data/powers';
import type { Hero } from '../entities/Hero';
import type { King } from '../entities/King';
import type { PatternProjectiles } from '../entities/patterns/HeroPattern';
import type { SoulBoltPool } from '../entities/SoulBolt';
import { CoinPool } from './CoinPool';
import { CombatFx } from './CombatFx';
import { Debug } from './Debug';
import { EnemyPool } from './EnemyPool';
import { EnemySpecials } from './EnemySpecials';
import { HealPickups } from './HealPickups';
import { KingPowers } from './KingPowers';
import { Orbiters } from './Orbiters';
import { RunStats } from './RunStats';
import { Spirits } from './Spirits';
import type { StageData, StageWalls } from './StageLoader';
import { Sword } from './Sword';
import { WaveDirector } from './WaveDirector';

/** Cards offered at one level-up. */
const CHOICES = 3;

/**
 * The phase 5 layer of a stage: wave enemies, coins, the level bar, powers,
 * orbiting souls, aim help and the fight's feel. StageScene makes one per
 * stage load and calls `update` every frame; everything else is events.
 */
export class Adventure {
    readonly stats = new RunStats();
    readonly enemies: EnemyPool;
    readonly waves: WaveDirector;
    readonly fx: CombatFx;
    private readonly coins: CoinPool;
    private readonly orbiters: Orbiters;
    private readonly specials: EnemySpecials;
    private readonly sword: Sword;
    private readonly powers: KingPowers;
    private readonly spirits: Spirits;
    private readonly heals: HealPickups;
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private hero: Hero | null = null;
    private pendingPicks = 0;

    constructor (scene: Phaser.Scene, data: StageData, king: King, walls: StageWalls, blockers: Phaser.GameObjects.GameObject[]) {
        this.scene = scene;
        this.king = king;
        king.stats = this.stats;
        this.enemies = new EnemyPool(scene, king, walls, blockers);
        this.coins = new CoinPool(scene);
        this.waves = new WaveDirector(scene, data.encounters ?? [], this.enemies, king, walls);
        this.orbiters = new Orbiters(scene);
        this.specials = new EnemySpecials(scene, this.enemies, this.waves, king);
        this.fx = new CombatFx(scene);
        this.sword = new Sword(scene, king, this.enemies, this.stats);
        this.powers = new KingPowers(scene, king, this.enemies, this.stats);
        this.spirits = new Spirits(scene, king, this.enemies, this.stats);
        this.heals = new HealPickups(scene, king, data.heals ?? []);

        const on = (event: string, handler: (...args: never[]) => void): void => {
            scene.events.on(event, handler);
            scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(event, handler));
        };
        on('enemy-killed', (x: number, y: number, def: EnemyDef) => this.coins.drop(x, y, def.coins));
        on('encounter-cleared', () => this.coins.pullAll());
        on('chest-opened', (x: number, y: number, coins: number) => this.coins.drop(x, y, coins));
        on('wave-cleared', () => this.coins.pullAll());
        on('level-up', () => { this.pendingPicks += 1; });
        on('power-chosen', (id: string) => this.choose(id));
        on('hud-ready', () => this.coins.announce());
        Debug.addHotkey('P', 'level up', () => scene.events.emit('level-up', this.coins.level));
    }

    /** The bolts are made after this object; their hits are wired here. */
    bindBolts (bolts: SoulBoltPool): void {
        this.scene.physics.add.overlap(bolts.group, this.enemies.group, (a, b) => {
            const enemy = this.enemies.enemyFrom(a, b);
            const bolt = bolts.boltFrom(a, b);
            if (enemy?.alive && bolts.strike(bolt, enemy)) {
                enemy.hit(bolts.damage, bolt.x, bolt.y);
                this.fx.spark(bolt.x, bolt.y);
            }
        });
    }

    setHero (hero: Hero | null): void {
        this.hero = hero;
    }

    /** The enemy projectile pool is made after this object; mini-boss volleys use it. */
    setShots (shots: PatternProjectiles): void {
        this.specials.setShots(shots);
    }

    /**
     * Where the next shot goes: the way the king faces. Only a small aim help:
     * an enemy (or the fighting hero) inside a narrow cone in front of him
     * pulls the shot onto it, so the player always decides the direction.
     * Writes into `out` (a unit vector).
     */
    aim (out: Phaser.Math.Vector2): Phaser.Math.Vector2 {
        const { x, y } = this.king;
        const facing = this.king.facing;
        const minCos = Math.cos(Phaser.Math.DegToRad(AIM_ASSIST_DEG));
        let best = this.enemies.bestInCone(x, y, facing, AUTO_AIM_RANGE, minCos);
        let tx = best?.x;
        let ty = best ? best.y - 6 : undefined;
        const hero = this.hero;
        if (hero?.isFighting) {
            const heroDist = Phaser.Math.Distance.Between(x, y, hero.x, hero.y);
            const enemyDist = best ? Phaser.Math.Distance.Between(x, y, best.x, best.y) : Infinity;
            const dx = (hero.x - x) / (heroDist || 1);
            const dy = (hero.y - 6 - y) / (heroDist || 1);
            if (heroDist < AUTO_AIM_RANGE && heroDist < enemyDist && dx * facing.x + dy * facing.y >= minCos) {
                tx = hero.x;
                ty = hero.y - 6;
                best = null;
            }
        }
        if (tx === undefined || ty === undefined) {
            return out.copy(facing);
        }
        out.set(tx - x, ty - y);
        return out.lengthSq() > 0 ? out.normalize() : out.copy(facing);
    }

    /** Left mouse button: one sword swing toward the mouse. */
    swingSword (): void {
        this.sword.swing(this.hero);
    }

    /** `canPick`: no dialogue open and the king is alive. */
    update (delta: number, now: number, canPick: boolean): void {
        this.enemies.update(delta);
        this.waves.update(delta);
        this.specials.update(delta);
        this.coins.update(delta, this.king.x, this.king.y, this.stats, now);
        this.orbiters.update(delta, this.king.x, this.king.y, now, this.stats, this.enemies, this.hero);
        this.powers.update(delta, now, this.hero);
        this.spirits.update(delta, this.hero);
        this.heals.update();

        if (canPick && this.pendingPicks > 0) {
            this.openChoice();
        }
    }

    /** The world and the HUD pause under the power cards. */
    private openChoice (): void {
        const options = rollPowers(this.stats, CHOICES);
        this.pendingPicks -= 1;
        if (options.length === 0) {
            return;
        }
        this.scene.scene.pause();
        this.scene.scene.pause('UI');
        const picked = options.map((id) => this.stats.timesPicked(id));
        this.scene.scene.launch('PowerChoice', { options, picked, level: this.coins.level });
    }

    private choose (id: string): void {
        applyPower(this.stats, id);
        if (id === 'heal') {
            this.king.heal(POWER_HEAL_HEARTS);
        }
        this.scene.events.emit('power-applied', id, this.stats.timesPicked(id));
    }
}

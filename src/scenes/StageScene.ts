import Phaser from 'phaser';
import { TILE_SIZE, WORLD_ZOOM } from '../config';
import { DEFAULT_STAGE_ID, getStage } from '../data/stages';
import { EnemyProjectilePool } from '../entities/EnemyProjectilePool';
import { Hero } from '../entities/Hero';
import { King } from '../entities/King';
import { PointMarker } from '../entities/PointMarker';
import { SoulBoltPool } from '../entities/SoulBolt';
import { Adventure } from '../systems/Adventure';
import { GameAudio } from '../systems/AudioSystem';
import { Darkness } from '../systems/Darkness';
import { DeathRestart } from '../systems/DeathRestart';
import { Debug } from '../systems/Debug';
import { FightController } from '../systems/FightController';
import { GameState } from '../systems/GameState';
import { InputSystem } from '../systems/InputSystem';
import { StageInteractions } from '../systems/StageInteractions';
import { StagePuzzles } from '../systems/StagePuzzles';
import { SideRooms } from '../systems/SideRooms';
import { TrainingCoach } from '../systems/TrainingCoach';
import { TutorialPrompts } from '../systems/TutorialPrompts';
import { loadStage } from '../systems/StageLoader';
import { loadTiledStage } from '../systems/TiledStageLoader';
import type { StageData, StageWalls } from '../systems/StageLoader';
import type { MinimapSource } from '../systems/Minimap';

// Camera follow smoothing (the portion of the distance closed each frame at
// 60 fps in Phaser 4). Presentation tuning, not a balance number.
const CAMERA_FOLLOW_LERP = 0.1;
/** Hero warnings are drawn on the floor: above the tiles, below the characters. */
const TELEGRAPH_DEPTH = 2;

/**
 * The playable world. Builds the current stage from its data file, moves the
 * king, fires bolts, and hands the hero to its attack pattern. What the king
 * does to the stage (talk, key, gate) lives in StageInteractions.
 */
export class StageScene extends Phaser.Scene {
    private stageId = DEFAULT_STAGE_ID;
    private king: King | null = null;
    private inputSystem: InputSystem | null = null;
    private bolts: SoulBoltPool | null = null;
    private enemyShots: EnemyProjectilePool | null = null;
    private interactions: StageInteractions | null = null;
    private hero: Hero | null = null;
    private fight: FightController | null = null;
    private point: PointMarker | null = null;
    private death: DeathRestart | null = null;
    private darkness: Darkness | null = null;
    private adventure: Adventure | null = null;
    private puzzles: StagePuzzles | null = null;
    private coach: TrainingCoach | null = null;
    private sideRooms: SideRooms | null = null;
    private readonly aimVector = new Phaser.Math.Vector2();
    private dialogueOpen = false;
    /** Read by the UI's minimap when it starts (phase 6). */
    minimapSource: MinimapSource | null = null;

    /** The UI announces dialogue state on this scene's emitter (see UIScene). */
    private readonly onDialogueStarted = (): void => {
        this.dialogueOpen = true;
        if (this.inputSystem) {
            this.inputSystem.enabled = false;
        }
    };

    private readonly onDialogueFinished = (): void => {
        this.dialogueOpen = false;
        if (this.inputSystem) {
            // The press that closed the box is still held this frame.
            this.inputSystem.blockAttackUntilRelease();
            this.inputSystem.enabled = true;
        }
    };

    /**
     * The star point is lit: remember it, freeze the king, and hand over to
     * the kingdom map, which continues to the next stage of the run (or the
     * ending after the last one).
     */
    private readonly onPointActivated = (): void => {
        if (this.inputSystem) {
            this.inputSystem.enabled = false;
        }

        GameState.recordPoint(this.stageId);
        this.scene.stop('UI');
        this.scene.start('Map', {
            stageId: this.stageId,
            nextStageId: GameState.nextStageAfter(this.stageId)
        });
    };

    constructor () {
        super('Stage');
    }

    /**
     * Picks the stage to build. A caller (the title screen later, or a restart)
     * passes an id; `?debug&stage=<id>` overrides it while testing. With
     * neither, the stage stays what it was, which is the default at boot.
     */
    init (data?: { stageId?: string }): void {
        const requested = data?.stageId ?? Debug.stageFromUrl();

        if (requested) {
            this.stageId = requested;
        }
    }

    create (): void {
        const source = getStage(this.stageId);
        GameState.enterStage(this.stageId);
        const stage = source.tiled ? loadTiledStage(this, source) : loadStage(this, source);
        // Positions from here on come from the map when the stage has one.
        const data = Debug.withHeroOverride(stage.data);

        this.physics.world.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setBounds(0, 0, stage.widthPx, stage.heightPx);
        this.cameras.main.setZoom(WORLD_ZOOM);

        const inputSystem = new InputSystem(this);
        this.inputSystem = inputSystem;
        // The scene instance is reused on a restart, so per-run state starts here.
        this.dialogueOpen = false;
        this.listenForDialogue();
        this.death = new DeathRestart(this, inputSystem, this.stageId);

        const king = new King(this, stage.kingSpawn.x, stage.kingSpawn.y, inputSystem);
        this.king = king;
        this.physics.add.collider(king, stage.walls);

        // The key and the gate exist before the bolts, so the closed gate can
        // be handed to the pool as a blocker in the same frame.
        const interactions = new StageInteractions(this, data, king, inputSystem, stage.npcs);
        this.interactions = interactions;

        const adventure = new Adventure(this, data, king, stage.walls, interactions.blockers);
        this.adventure = adventure;
        const bolts = new SoulBoltPool(this, stage.walls, interactions.blockers, adventure.stats);
        this.bolts = bolts;
        adventure.bindBolts(bolts);
        this.puzzles = new StagePuzzles(this, data, king, stage.walls, bolts, adventure.waves);

        const enemyShots = new EnemyProjectilePool(this, king, stage.walls, interactions.blockers);
        this.enemyShots = enemyShots;
        adventure.setShots(enemyShots);
        const hero = this.createHero(data, king, stage.walls, bolts, enemyShots);
        adventure.setHero(hero);
        this.fight = new FightController(this, hero, data.hero?.id ?? null, heroZoneRect(data));
        this.point = data.point ? new PointMarker(this, data.point) : null;
        this.darkness = data.dark ? new Darkness(this) : null;
        this.minimapSource = {
            widthTiles: Math.round(stage.widthPx / TILE_SIZE), heightTiles: Math.round(stage.heightPx / TILE_SIZE),
            walls: stage.walls, king, npcs: stage.npcs, enemies: adventure.enemies, hero, blockers: interactions.blockers
        };

        // roundPixels=true: startFollow defaults it to false, and rounding the
        // camera origin avoids jitter for a pixel-art world at integer zoom.
        this.cameras.main.startFollow(king, true, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP);

        GameAudio.bindStage(this, data.music ?? null);
        new TutorialPrompts(this, data.prompts ?? []);
        this.sideRooms = data.doors ? new SideRooms(this, king, data) : null;
        this.coach = data.training ? new TrainingCoach(this, king, inputSystem, data.training.next) : null;
        this.scene.launch('UI');
    }

    update (_time: number, delta: number): void {
        const { king, inputSystem, bolts, interactions, hero, fight, point, death } = this;
        if (!king || !inputSystem || !bolts || !interactions) {
            return;
        }

        if (inputSystem.pausePressed()) {
            this.openPause();
            return;
        }
        if (inputSystem.mapPressed() && !this.dialogueOpen && !this.death?.update()) {
            this.scene.pause();
            this.scene.pause('UI');
            this.scene.launch('KingdomMap', { stageId: this.stageId });
            return;
        }

        king.updateMovement();
        this.darkness?.follow(king.x, king.y);
        // A fallen king waits for E (the stage restarts); nothing else runs.
        if (death?.update()) {
            return;
        }
        // Before the interactions, so the frame the king steps into the zone
        // already locks input for the hero's conversation.
        fight?.update(king.x, king.y);
        // Before the interactions: the last lesson reads E first.
        this.coach?.update();
        interactions.update(this.dialogueOpen);
        hero?.update(delta);
        point?.update(king.x, king.y, inputSystem.interactHeld(), delta);
        this.adventure?.update(delta, this.time.now, !this.dialogueOpen);
        this.puzzles?.update(delta);
        this.sideRooms?.update();
        const aim = this.adventure ? this.adventure.aim(this.aimVector) : king.facing;
        const fired = bolts.fire(inputSystem.attackHeld(), king.x, king.y - 4, aim, this.time.now);
        if (fired) {
            this.events.emit('bolt-fired');
        }
        if (inputSystem.swordPressed()) {
            this.adventure?.swingSword();
        }
        bolts.update(this.time.now);
        this.enemyShots?.update(delta);
        Debug.setActiveBolts(bolts.countActive(), this.enemyShots?.countActive() ?? 0);
    }

    /** Esc: the world and the HUD stop under the pause screen. */
    private openPause (): void {
        if (this.death?.update()) {
            return;
        }
        this.scene.pause();
        this.scene.pause('UI');
        this.scene.launch('Pause');
    }

    /**
     * Places the stage's hero where its data says. It waits there disabled until
     * the FightController starts the fight.
     */
    private createHero (
        data: StageData,
        king: King,
        walls: StageWalls,
        bolts: SoulBoltPool,
        enemyShots: EnemyProjectilePool
    ): Hero | null {
        const spawn = data.hero;
        if (!spawn) {
            return null;
        }

        const hero = new Hero(
            this,
            spawn.x * TILE_SIZE + TILE_SIZE / 2,
            spawn.y * TILE_SIZE + TILE_SIZE / 2,
            spawn.id,
            king,
            walls,
            { projectiles: enemyShots, telegraph: this.add.graphics().setDepth(TELEGRAPH_DEPTH) }
        );
        this.hero = hero;

        // A bolt that reaches the hero is spent: damage it, then pool the bolt.
        this.physics.add.overlap(bolts.group, hero, (objectA, objectB) => {
            if (bolts.strike(bolts.boltFrom(objectA, objectB), hero)) {
                hero.takeDamage(bolts.damage);
            }
        });

        return hero;
    }

    /** This scene's emitter keeps its listeners across a restart, so remove them. */
    private listenForDialogue (): void {
        this.events.on('dialogue-started', this.onDialogueStarted);
        this.events.on('dialogue-finished', this.onDialogueFinished);
        this.events.on('point-activated', this.onPointActivated);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.events.off('dialogue-started', this.onDialogueStarted);
            this.events.off('dialogue-finished', this.onDialogueFinished);
            this.events.off('point-activated', this.onPointActivated);
            this.interactions = null;
            this.hero = null;
            this.enemyShots = null;
            this.fight = null;
            this.point = null;
            this.death = null;
            this.darkness = null;
            this.adventure = null;
            this.puzzles = null;
            this.coach = null;
            this.sideRooms = null;
        });
    }
}

/** The hero zone in world pixels; null when the stage has none. */
function heroZoneRect (data: StageData): Phaser.Geom.Rectangle | null {
    const zone = data.heroZone;
    if (!zone) {
        return null;
    }

    return new Phaser.Geom.Rectangle(
        zone.x * TILE_SIZE,
        zone.y * TILE_SIZE,
        zone.w * TILE_SIZE,
        zone.h * TILE_SIZE
    );
}

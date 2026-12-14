import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, GATE_MESSAGE_MS } from '../config';
import { Settings } from '../systems/Settings';
import { AdventureHud } from '../systems/AdventureHud';
import { BottleGraphic } from '../systems/BottleGraphic';
import { Debug } from '../systems/Debug';
import { GameState } from '../systems/GameState';
import { DialogueBox } from '../systems/DialogueBox';
import type { DialogueLine } from '../systems/DialogueBox';
import { HudMessage } from '../systems/HudMessage';
import { HeroHealthBar } from '../systems/HeroHealthBar';
import { TrainingBox } from '../systems/TrainingBox';
import { Minimap } from '../systems/Minimap';
import type { StageScene } from './StageScene';
import { I18n } from '../systems/I18n';
import { InteractHint } from '../systems/InteractHint';
import { drawStarHud } from '../systems/StarHud';
import type { HintTarget } from '../systems/InteractHint';

// HUD presentation tuning (not balance numbers, so they stay in this scene).
const HEART_SCALE = 3;
const HEART_STEP = 30;
const HEART_X = 16;
const HEART_Y = 56;

const KEY_ICON_Y = 62;
/** The bottle on the king's belt, bottom left (GAME_DESIGN section 4). */
const BOTTLE_X = 44;
const BOTTLE_MARGIN = 20;
const BOTTLE_UNIT = 4;
/** The mini star, top right. */
const STAR_MARGIN = 16;
const DEBUG_STAR_TOP = 120;

/** Debug-only sample conversation: Sir Cassian's five lines (docs/TEXTS.md). */
const TEST_DIALOGUE: DialogueLine[] = [
    { speaker: 'name.cassian', text: 'hero5.1' },
    { speaker: 'name.cassian', text: 'hero5.2' },
    { speaker: 'name.king', text: 'hero5.3' },
    { speaker: 'name.cassian', text: 'hero5.4' },
    { speaker: 'name.king', text: 'hero5.5' }
];

/**
 * Screen-space UI. It runs at zoom 1, above the zoomed world, so text stays sharp.
 */
export class UIScene extends Phaser.Scene {
    private title!: Phaser.GameObjects.Text;
    private hearts: Phaser.GameObjects.Image[] = [];
    private keyIcon!: Phaser.GameObjects.Image;
    private heroBar!: HeroHealthBar;
    private hudMessage!: HudMessage;
    private dialogue!: DialogueBox;
    private hint!: InteractHint;
    private pointHint!: InteractHint;
    private adventureHud!: AdventureHud;
    private trainingBox!: TrainingBox;
    private minimap: Minimap | null = null;

    private readonly onLanguageChanged = (): void => {
        this.title.setText(I18n.t('ui.title'));
        this.dialogue.refreshLanguage();
        this.hint.refreshLanguage();
        this.pointHint.refreshLanguage();
        this.hudMessage.refreshLanguage();
        this.adventureHud.refreshLanguage();
        this.trainingBox.refreshLanguage();
    };

    constructor () {
        super('UI');
    }

    create (): void {
        this.title = this.add.text(16, 16, I18n.t('ui.title'), {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: '32px',
            color: '#ffffff'
        }).setOrigin(0, 0);

        this.createHearts();
        this.keyIcon = this.add.image(HEART_X + Settings.mods.hearts * HEART_STEP + 10, KEY_ICON_Y, 'key')
            .setOrigin(0, 0)
            .setScale(HEART_SCALE)
            .setVisible(false);
        this.heroBar = new HeroHealthBar(this);
        new BottleGraphic(this, BOTTLE_X, GAME_HEIGHT - BOTTLE_MARGIN, BOTTLE_UNIT)
            .setFill(GameState.activatedPoints.length / GameState.stageOrder.length);
        // In debug the overlay sits top right, so the star moves below it.
        drawStarHud(this, GAME_WIDTH - STAR_MARGIN, Debug.active ? DEBUG_STAR_TOP : STAR_MARGIN, GameState.activatedPoints);
        this.hudMessage = new HudMessage(this);
        this.createDialogue();
        this.hint = new InteractHint(this, this.scene.get<Phaser.Scene>('Stage'));
        this.pointHint = new InteractHint(this, this.scene.get<Phaser.Scene>('Stage'), 'tut.point_hold');
        this.adventureHud = new AdventureHud(this, this.scene.get<Phaser.Scene>('Stage'));
        this.trainingBox = new TrainingBox(this, this.scene.get<Phaser.Scene>('Stage'));
        const mapSource = this.scene.get<StageScene>('Stage').minimapSource;
        this.minimap = mapSource ? new Minimap(this, mapSource) : null;
        this.listenToStage();
        I18n.events.on('language-changed', this.onLanguageChanged);
        Debug.addHotkey('L', 'language', () => I18n.toggle());
        Debug.init(this);
        // The Stage was built first; now it may announce coins and the level.
        this.scene.get<Phaser.Scene>('Stage').events.emit('hud-ready');
    }

    update (_time: number, delta: number): void {
        Debug.update();
        this.dialogue.update(delta);
        this.hint.update(this.dialogue.isOpen());
        this.pointHint.update(this.dialogue.isOpen());
        this.minimap?.setVisible(!this.dialogue.isOpen());
        this.minimap?.update(delta);
    }

    /** Full hearts at boot. The Stage announces later changes on its events. */
    private createHearts (): void {
        for (let i = 0; i < Settings.mods.hearts; i++) {
            this.hearts.push(
                this.add.image(HEART_X + i * HEART_STEP, HEART_Y, 'heart_full')
                    .setOrigin(0, 0)
                    .setScale(HEART_SCALE)
            );
        }
    }

    /**
     * The box's own emitter dies with the box, so it needs no cleanup. Dialogue
     * is gameplay state though, so both edges are forwarded to the Stage.
     */
    private createDialogue (): void {
        this.dialogue = new DialogueBox(this);
        this.dialogue.events.on('opened', () => this.announceToStage('dialogue-started'));
        this.dialogue.events.on('closed', () => this.announceToStage('dialogue-finished'));
        Debug.addHotkey('T', 'dialogue', () => this.dialogue.start(TEST_DIALOGUE));
    }

    private announceToStage (event: 'dialogue-started' | 'dialogue-finished'): void {
        this.scene.get<Phaser.Scene>('Stage').events.emit(event);
    }

    /** The Stage emitter outlives this scene, so remove both listeners on shutdown. */
    private listenToStage (): void {
        const stage = this.scene.get<Phaser.Scene>('Stage');
        const onHeartsChanged = (current: number, max: number): void => {
            this.drawHearts(current, max);
        };
        const onPlayerDied = (): void => {
            // A death mid-fight resets the hero (Task 2.5), so its bar goes too.
            this.heroBar.hide();
        };

        const onDialogueRequested = (lines: DialogueLine[]): void => {
            this.dialogue.start(lines);
        };
        const onDialogueAdvance = (): void => {
            this.dialogue.advance();
        };
        const onHintChanged = (target: HintTarget): void => {
            this.hint.setTarget(target);
        };
        const onKeyCollected = (): void => {
            this.keyIcon.setVisible(true);
            this.hudMessage.show('ui.key_found', GATE_MESSAGE_MS);
        };
        const onGateLocked = (): void => {
            this.hudMessage.show('ui.gate_locked', GATE_MESSAGE_MS);
        };
        // The bar appears with the fight and goes away with the hero.
        const onHeroHealth = (current: number, max: number): void => {
            this.heroBar.set(current, max);
        };
        const onHeroDefeated = (): void => {
            this.heroBar.hide();
        };
        // The star point appeared: the prompt stays until the map takes over.
        const onPointShown = (): void => this.hudMessage.show('tut.point');
        const onPointHint = (target: HintTarget): void => this.pointHint.setTarget(target);
        const onHudMessage = (key: string, durationMs: number): void => this.hudMessage.show(key, durationMs);

        stage.events.on('hearts-changed', onHeartsChanged);
        stage.events.on('player-died', onPlayerDied);
        stage.events.on('dialogue-requested', onDialogueRequested);
        stage.events.on('dialogue-advance', onDialogueAdvance);
        stage.events.on('npc-hint-changed', onHintChanged);
        stage.events.on('key-collected', onKeyCollected);
        stage.events.on('gate-locked', onGateLocked);
        stage.events.on('hero-health-changed', onHeroHealth);
        stage.events.on('hero-defeated', onHeroDefeated);
        stage.events.on('point-shown', onPointShown);
        stage.events.on('point-hint-changed', onPointHint);
        stage.events.on('hud-message', onHudMessage);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            stage.events.off('hearts-changed', onHeartsChanged);
            stage.events.off('player-died', onPlayerDied);
            stage.events.off('dialogue-requested', onDialogueRequested);
            stage.events.off('dialogue-advance', onDialogueAdvance);
            stage.events.off('npc-hint-changed', onHintChanged);
            stage.events.off('key-collected', onKeyCollected);
            stage.events.off('gate-locked', onGateLocked);
            stage.events.off('hero-health-changed', onHeroHealth);
            stage.events.off('hero-defeated', onHeroDefeated);
            stage.events.off('point-shown', onPointShown);
            stage.events.off('point-hint-changed', onPointHint);
            stage.events.off('hud-message', onHudMessage);
            I18n.events.off('language-changed', this.onLanguageChanged);
            // A dialogue cannot survive this scene, and the Stage must get its
            // input back even if the scene stops mid-conversation.
            this.dialogue.close();
            this.hearts = [];
        });
    }

    /** Swaps textures by index; extra slots above max are hidden. */
    private drawHearts (current: number, max: number): void {
        this.hearts.forEach((heart, index) => {
            heart.setTexture(index < current ? 'heart_full' : 'heart_empty');
            heart.setVisible(index < max);
        });
    }
}

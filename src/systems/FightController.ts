import Phaser from 'phaser';
import { getHero } from '../data/heroes';
import type { Hero } from '../entities/Hero';
import type { DialogueLine } from './DialogueBox';
import { Debug } from './Debug';

/** The four beats of a hero encounter, in order. */
export type FightState = 'idle' | 'dialogue' | 'fighting' | 'won';

/**
 * Runs one hero encounter: waiting behind the gate, the words before the fight,
 * the fight itself, and the win.
 *
 * The zone comes from the stage data (`heroZone`) and is armed once per stage
 * load: it fires on the first entry after `gate-opened`, then stays quiet, so
 * walking in and out cannot restart the conversation. Only the king's death
 * arms it again.
 *
 * It talks to the rest of the game through the Stage scene's events: it emits
 * `dialogue-requested` (the existing dialogue path) and `fight-started`, and it
 * listens to `gate-opened`, `dialogue-finished`, `hero-defeated` and
 * `player-died`. It never imports the scene or the UI.
 */
export class FightController {
    private state: FightState = 'idle';
    /** False once the dialogue has played; the king's death sets it back. */
    private zoneArmed: boolean;
    private gateOpened = false;
    /** A dead king starts no conversation; the restart (Task 2.7) brings him back. */
    private kingDown = false;

    private readonly scene: Phaser.Scene;
    private readonly hero: Hero | null;
    private readonly lines: DialogueLine[];
    private readonly zone: Phaser.Geom.Rectangle | null;

    private readonly onGateOpened = (): void => {
        this.gateOpened = true;
    };

    /** Only the hero's own conversation counts; Mira's closes in `idle`. */
    private readonly onDialogueFinished = (): void => {
        if (this.state === 'dialogue') {
            this.startFight();
        }
    };

    private readonly onHeroDefeated = (): void => {
        if (this.state === 'fighting') {
            this.enter('won');
        }
    };

    /**
     * The king fell mid-fight: the hero goes back to full health and waits, and
     * the zone is armed again so the conversation plays after the restart.
     * Task 2.7 owns the death screen and the restart itself.
     */
    private readonly onPlayerDied = (): void => {
        this.kingDown = true;

        if (this.state !== 'fighting') {
            return;
        }

        this.hero?.reset();
        this.zoneArmed = this.zone !== null;
        this.enter('idle');
    };

    /** Healed (debug `H`, or a future retry): the conversation may happen again. */
    private readonly onHeartsChanged = (current: number): void => {
        if (current > 0) {
            this.kingDown = false;
        }
    };

    /**
     * `zone` is the hero zone in world pixels, or null for a stage without one.
     * `heroId` is the stage's `hero.id`; its words come from heroes data.
     */
    constructor (
        scene: Phaser.Scene,
        hero: Hero | null,
        heroId: string | null,
        zone: Phaser.Geom.Rectangle | null
    ) {
        this.scene = scene;
        this.hero = hero;
        this.zone = zone;
        this.lines = hero && heroId ? getHero(heroId).dialogue : [];
        this.zoneArmed = zone !== null;

        scene.events.on('gate-opened', this.onGateOpened);
        scene.events.on('dialogue-finished', this.onDialogueFinished);
        scene.events.on('hero-defeated', this.onHeroDefeated);
        scene.events.on('player-died', this.onPlayerDied);
        scene.events.on('hearts-changed', this.onHeartsChanged);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());

        // Debug only: `F` starts the fight without the walk and the words.
        Debug.addHotkey('F', 'fight', () => this.skip());
        Debug.setFightState(this.state);
    }

    /** Called every frame by StageScene, with the king's feet position. */
    update (kingX: number, kingY: number): void {
        if (this.state !== 'idle' || !this.zoneArmed || !this.gateOpened || this.kingDown) {
            return;
        }

        if (!this.zone || !Phaser.Geom.Rectangle.Contains(this.zone, kingX, kingY)) {
            return;
        }

        this.startDialogue();
    }

    /** The debug `F` key: skip the walk-in and the words. */
    skip (): void {
        if (this.state === 'idle') {
            this.startFight();
        }
    }

    private startDialogue (): void {
        this.zoneArmed = false;

        if (!this.hero || this.lines.length === 0) {
            this.startFight();
            return;
        }

        this.enter('dialogue');
        this.scene.events.emit('dialogue-requested', this.lines);
    }

    private startFight (): void {
        if (!this.hero) {
            return;
        }

        this.zoneArmed = false;
        this.enter('fighting');
        this.hero.start();
        this.scene.events.emit('fight-started');
    }

    private enter (state: FightState): void {
        this.state = state;
        Debug.setFightState(state);
    }

    /** The scene's emitter outlives this object, so drop every listener. */
    private release (): void {
        this.scene.events.off('gate-opened', this.onGateOpened);
        this.scene.events.off('dialogue-finished', this.onDialogueFinished);
        this.scene.events.off('hero-defeated', this.onHeroDefeated);
        this.scene.events.off('player-died', this.onPlayerDied);
        this.scene.events.off('hearts-changed', this.onHeartsChanged);
    }
}

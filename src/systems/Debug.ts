import Phaser from 'phaser';
import type { StageData } from './StageLoader';

/** Where `?debug&hero=<id>` places a hero in a stage that has none (tiles). */
const DEBUG_HERO_TILE = { x: 30, y: 16 };

/** How often the overlay refreshes, in ms. Debug presentation, not a balance number. */
export const DEBUG_OVERLAY_REFRESH_MS = 250;

type DebugHotkey = {
    keyName: string;
    label: string;
    callback: () => void;
    key: Phaser.Input.Keyboard.Key | null;
};

/**
 * Debug helpers. They exist only when the page is loaded with ?debug in the
 * URL; in a normal load every method is a no-op.
 *
 * Other systems use the exported object:
 *   Debug.addHotkey('K', 'damage', () => king.takeDamage(1));
 *   Debug.setActiveBolts(pool.countActive(true));
 */
class DebugSystem {
    /** True only when the page URL contains ?debug. */
    readonly active = new URLSearchParams(window.location.search).has('debug');

    /** The UI scene, which owns the keyboard keys for the hotkeys. */
    private scene: Phaser.Scene | null = null;
    private readonly hotkeys: DebugHotkey[] = [];
    private readonly params = new URLSearchParams(window.location.search);
    private overlay: Phaser.GameObjects.Text | null = null;
    private activeBolts = 0;
    private activeEnemyShots = 0;
    private fightState = 'idle';

    /**
     * The `stage` URL parameter (?debug&stage=stage1). Debug only: a normal
     * load always starts on the default stage.
     */
    stageFromUrl (): string | null {
        return this.active ? this.params.get('stage') : null;
    }

    /** The `hero` URL parameter (?debug&hero=grum), or null. */
    heroFromUrl (): string | null {
        return this.active ? this.params.get('hero') : null;
    }

    /**
     * Debug only: `?debug&hero=<id>` puts that hero in the loaded stage (the
     * test room by default), where `F` starts the fight. A normal load and a
     * stage without the parameter get their data back unchanged.
     */
    withHeroOverride (data: StageData): StageData {
        const heroId = this.heroFromUrl();
        if (!heroId) {
            return data;
        }
        const spawn = data.hero ?? DEBUG_HERO_TILE;
        return { ...data, hero: { x: spawn.x, y: spawn.y, id: heroId } };
    }

    /** Called once by UIScene.create. Safe to call again after a restart. */
    init (scene: Phaser.Scene): void {
        if (!this.active) {
            return;
        }

        this.scene = scene;

        // Arcade bodies live in the Stage scene, so its world draws the hitboxes.
        // Every Stage start builds a new world without one, so check each time.
        const stage = scene.scene.get<Phaser.Scene>('Stage');
        if (stage && !stage.physics.world.debugGraphic) {
            stage.physics.world.createDebugGraphic();
        }

        // A Scene restart rebuilds its keyboard plugin, so the old Key objects
        // no longer receive events. Rebind every hotkey on every start.
        for (const hotkey of this.hotkeys) {
            hotkey.key = this.bindKey(scene, hotkey.keyName);
        }

        this.createOverlay(scene);
    }

    /** Small top-right panel: FPS, active bolts and the registered hotkeys. */
    private createOverlay (scene: Phaser.Scene): void {
        // `active` is false once a Text has been destroyed with its scene.
        if (this.overlay?.active) {
            return;
        }

        this.overlay = scene.add.text(scene.scale.width - 8, 8, this.getOverlayText(), {
            fontFamily: 'Cairo',
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            padding: { x: 6, y: 4 },
            align: 'right'
        }).setOrigin(1, 0);

        scene.time.addEvent({
            delay: DEBUG_OVERLAY_REFRESH_MS,
            loop: true,
            callback: () => this.overlay?.setText(this.getOverlayText())
        });
    }

    /**
     * Registers a debug-only hotkey. The overlay lists it. In a normal load
     * nothing is registered, so the key does nothing.
     */
    addHotkey (keyName: string, label: string, callback: () => void): void {
        if (!this.active) {
            return;
        }

        // A scene restart re-registers its keys. Replace the old callback so a
        // key press never runs against a stale scene instance.
        const existing = this.hotkeys.find((hotkey) => hotkey.keyName === keyName);
        if (existing) {
            existing.label = label;
            existing.callback = callback;
            return;
        }

        this.hotkeys.push({
            keyName,
            label,
            callback,
            key: this.scene ? this.bindKey(this.scene, keyName) : null
        });
    }

    /** Polls the registered hotkeys. Called by UIScene every frame. */
    update (): void {
        if (!this.active) {
            return;
        }

        for (const hotkey of this.hotkeys) {
            if (hotkey.key && Phaser.Input.Keyboard.JustDown(hotkey.key)) {
                hotkey.callback();
            }
        }
    }

    /** Tasks call this to show a live number in the overlay (Task 1.6: bolts). */
    setActiveBolts (count: number, enemyShots = 0): void {
        this.activeBolts = count;
        this.activeEnemyShots = enemyShots;
    }

    /** The FightController reports every state change here (Task 2.5). */
    setFightState (state: string): void {
        this.fightState = state;
    }

    /** The overlay text: FPS, active bolts, the fight state and every hotkey. */
    getOverlayText (): string {
        const fps = this.scene ? Math.round(this.scene.game.loop.actualFps) : 0;
        const hotkeys = this.hotkeys.length > 0
            ? this.hotkeys.map((hotkey) => `${hotkey.keyName} ${hotkey.label}`).join(' | ')
            : 'none';

        return [
            `FPS: ${fps}`,
            `Bolts: ${this.activeBolts}  Enemy shots: ${this.activeEnemyShots}`,
            `Fight: ${this.fightState}`,
            `Hotkeys: ${hotkeys}`
        ].join('\n');
    }

    private bindKey (scene: Phaser.Scene, keyName: string): Phaser.Input.Keyboard.Key | null {
        const keyboard = scene.input.keyboard;
        return keyboard ? keyboard.addKey(keyName) : null;
    }
}

export const Debug = new DebugSystem();

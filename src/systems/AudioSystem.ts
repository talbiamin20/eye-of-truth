import Phaser from 'phaser';
import { BOLT_INTERVAL_MS } from '../config';
import { Settings } from './Settings';

/** Logical sound name to its file under public/ (docs/AUDIO.md). */
export const AUDIO_FILES: Record<string, string> = {
    music_title: 'assets/audio/music/title.ogg',
    music_village: 'assets/audio/music/village.ogg',
    music_wood: 'assets/audio/music/wood.ogg',
    music_cave: 'assets/audio/music/cave.ogg',
    music_temple: 'assets/audio/music/temple.ogg',
    music_castle: 'assets/audio/music/castle.ogg',
    music_boss: 'assets/audio/music/boss.ogg',
    music_end: 'assets/audio/music/end.ogg',
    sfx_bolt: 'assets/audio/sfx/bolt.wav',
    sfx_key: 'assets/audio/sfx/key.wav',
    sfx_gate: 'assets/audio/sfx/gate.wav',
    sfx_hit: 'assets/audio/sfx/hurt.wav',
    sfx_hero_hit: 'assets/audio/sfx/hero_hit.wav',
    sfx_die: 'assets/audio/sfx/die.wav',
    sfx_point: 'assets/audio/sfx/point.wav',
    sfx_hero_down: 'assets/audio/sfx/hero_down.wav',
    sfx_switch: 'assets/audio/sfx/switch.wav',
    sfx_wrong: 'assets/audio/sfx/wrong.wav',
    sfx_menu_move: 'assets/audio/sfx/menu_move.wav',
    sfx_menu_select: 'assets/audio/sfx/menu_select.wav',
    sfx_star: 'assets/audio/sfx/star.wav',
    sfx_lantern: 'assets/audio/sfx/lantern.wav',
    sfx_drink: 'assets/audio/sfx/drink.wav'
};

/** Stage event to the sound it plays. */
const STAGE_SOUNDS: Record<string, string> = {
    'key-collected': 'sfx_key',
    'gate-opened': 'sfx_gate',
    'hero-defeated': 'sfx_hero_down',
    'player-died': 'sfx_die',
    'switch-pressed': 'sfx_switch',
    'switch-wrong': 'sfx_wrong',
    'switches-solved': 'sfx_gate',
    'item-given': 'sfx_lantern',
    'bolt-fired': 'sfx_bolt',
    // Phase 5: waves, coins, powers, puzzles.
    'enemy-killed': 'sfx_hero_hit',
    'coin-collected': 'sfx_menu_move',
    'level-up': 'sfx_star',
    'wave-started': 'sfx_switch',
    'thief-caught': 'sfx_key',
    'seal-solved': 'sfx_gate',
    // Phase 6: sword, new powers, heart potions.
    'sword-swung': 'sfx_bolt',
    'thunder-struck': 'sfx_hero_down',
    'blades-whirled': 'sfx_switch',
    'shield-broke': 'sfx_wrong',
    'heal-picked': 'sfx_lantern',
    'training-lesson-done': 'sfx_star',
    'door-used': 'sfx_gate',
    'chest-opened': 'sfx_key'
};

/** The same sound never starts twice closer than this (many coins in one frame). */
const SAME_SOUND_GAP_MS = 60;

const BOSS_MUSIC = 'music_boss';

/**
 * Music and sound effects. It never imports gameplay code: scenes ask for
 * music with `music-request` (a key, or null for silence) and for a one-shot
 * with `sfx-request` on the game emitter, menus announce `menu-move` and
 * `menu-select`, and `bindStage` maps a stage's own events to sounds. The
 * volumes come from Settings and change at once.
 */
class AudioStore {
    private game: Phaser.Game | null = null;
    private music: Phaser.Sound.BaseSound | null = null;
    private musicKey: string | null = null;
    /** The stage's own music, to come back to after the boss music. */
    private stageMusic: string | null = null;
    private readonly lastPlayedAt = new Map<string, number>();

    init (game: Phaser.Game): void {
        this.game = game;
        game.events.on('music-request', (key: string | null) => this.playMusic(key));
        game.events.on('sfx-request', (key: string) => this.playSfx(key));
        game.events.on('menu-move', () => this.playSfx('sfx_menu_move'));
        game.events.on('menu-select', () => this.playSfx('sfx_menu_select'));
        Settings.events.on('changed', () => this.applyVolume());
        // M mutes everywhere: on the window, so it works in every scene.
        window.addEventListener('keydown', (event) => {
            if (event.code === 'KeyM' && !event.repeat) {
                this.toggleMute();
            }
        });
    }

    /** Plays the stage's music and its event sounds until the scene shuts down. */
    bindStage (scene: Phaser.Scene, musicKey: string | null): void {
        this.stageMusic = musicKey;
        this.playMusic(musicKey);

        const handlers: Array<[string, (...args: unknown[]) => void]> = Object.entries(STAGE_SOUNDS)
            .map(([event, key]) => [event, () => this.playStageSfx(key)]);
        handlers.push(['fight-started', () => this.playMusic(BOSS_MUSIC)]);
        handlers.push(['hero-defeated', () => this.playMusic(this.stageMusic)]);
        handlers.push(['hearts-changed', (current, max) => this.onHearts(current as number, max as number)]);
        handlers.push(['hero-health-changed', (current, max) => this.onHeroHealth(current as number, max as number)]);

        handlers.forEach(([event, handler]) => scene.events.on(event, handler));
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            handlers.forEach(([event, handler]) => scene.events.off(event, handler));
        });
    }

    /** M: mutes and unmutes everything. */
    toggleMute (): void {
        if (this.game) {
            this.game.sound.mute = !this.game.sound.mute;
        }
    }

    private onHearts (current: number, max: number): void {
        if (current > 0 && current < max) {
            this.playSfx('sfx_hit');
        }
    }

    private onHeroHealth (current: number, max: number): void {
        if (current > 0 && current < max) {
            this.playSfx('sfx_hero_hit');
        }
    }

    /** The bolt sound is throttled like the bolt itself. */
    private playStageSfx (key: string): void {
        const now = this.game?.loop.time ?? 0;
        const gap = key === 'sfx_bolt' ? BOLT_INTERVAL_MS * 0.7 : SAME_SOUND_GAP_MS;
        if (now - (this.lastPlayedAt.get(key) ?? Number.NEGATIVE_INFINITY) < gap) {
            return;
        }
        this.lastPlayedAt.set(key, now);
        this.playSfx(key);
    }

    private playMusic (key: string | null): void {
        const sound = this.game?.sound;
        if (!sound || key === this.musicKey) {
            return;
        }

        this.music?.stop();
        this.music?.destroy();
        this.music = null;
        this.musicKey = key;

        if (key && this.game?.cache.audio.exists(key)) {
            this.music = sound.add(key, { loop: true, volume: Settings.music });
            this.music.play();
        }
    }

    private playSfx (key: string): void {
        const sound = this.game?.sound;
        // Before the first key press the browser blocks audio; queued effects
        // would all play at once when it unlocks, so they are dropped instead.
        if (!sound || sound.locked || !this.game?.cache.audio.exists(key)) {
            return;
        }
        sound.play(key, { volume: Settings.sfx });
    }

    private applyVolume (): void {
        const music = this.music as Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound | null;
        music?.setVolume(Settings.music);
    }
}

export const GameAudio = new AudioStore();

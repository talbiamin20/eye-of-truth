import Phaser from 'phaser';
import { MUSIC_VOLUME, SFX_VOLUME, VOLUME_STEP } from '../config';
import { I18n } from './I18n';
import type { Language } from './I18n';

/** Where the player's choices are kept between visits. */
const STORAGE_KEY = 'eye-of-truth-settings';

type SavedSettings = {
    language: Language;
    music: number;
    sfx: number;
};

/**
 * The player's settings: language, music volume and effects volume, saved to
 * localStorage. `changed` is emitted after every change so the audio system
 * can apply new volumes at once. The language itself lives in I18n.
 */
class SettingsStore {
    readonly events = new Phaser.Events.EventEmitter();

    music = MUSIC_VOLUME;
    sfx = SFX_VOLUME;

    /** Called once at boot: reads the saved values and applies the language. */
    load (): void {
        const saved = readSaved();
        if (!saved) {
            return;
        }

        this.music = clampVolume(saved.music ?? MUSIC_VOLUME);
        this.sfx = clampVolume(saved.sfx ?? SFX_VOLUME);
        if (saved.language === 'en' || saved.language === 'ar') {
            I18n.setLanguage(saved.language);
        }
    }

    toggleLanguage (): void {
        I18n.toggle();
        this.save();
    }

    /** `direction` is -1 or 1: one VOLUME_STEP down or up. */
    stepMusic (direction: number): void {
        this.music = clampVolume(this.music + direction * VOLUME_STEP);
        this.save();
    }

    stepSfx (direction: number): void {
        this.sfx = clampVolume(this.sfx + direction * VOLUME_STEP);
        this.save();
    }

    private save (): void {
        const data: SavedSettings = { language: I18n.getLanguage(), music: this.music, sfx: this.sfx };
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {
            // Private mode or storage disabled: the settings still apply for this visit.
        }
        this.events.emit('changed');
    }
}

function readSaved (): Partial<SavedSettings> | null {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        // JSON.parse returns any; only the fields checked in load() are used.
        return raw ? JSON.parse(raw) as Partial<SavedSettings> : null;
    } catch {
        return null;
    }
}

/** Keeps a volume in 0..1 and rounds away float drift from repeated steps. */
function clampVolume (value: number): number {
    return Math.round(Phaser.Math.Clamp(value, 0, 1) * 100) / 100;
}

export const Settings = new SettingsStore();

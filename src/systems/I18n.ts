import Phaser from 'phaser';
import ar from '../data/text/ar.json';
import en from '../data/text/en.json';
import { Debug } from './Debug';

export type Language = 'en' | 'ar';

type Dictionary = Record<string, string>;

/**
 * The only source of visible text. Dictionaries come from the provided JSON
 * files; callers use keys, never literal strings. Changing language emits
 * `language-changed` so open text can refresh itself.
 */
class I18nSystem {
    readonly events = new Phaser.Events.EventEmitter();

    private language: Language = 'en';
    private readonly dictionaries: Record<Language, Dictionary> = { en, ar };

    /** Looks up a key in the current language. Missing keys are visible. */
    t (key: string): string {
        const text = this.dictionaries[this.language][key];
        if (text === undefined) {
            if (Debug.active) {
                console.warn(`[I18n] missing key: ${key}`);
            }
            return `[${key}]`;
        }

        return text;
    }

    /** Emits `language-changed` only when the language really changes. */
    setLanguage (language: Language): void {
        if (language === this.language) {
            return;
        }

        this.language = language;
        this.events.emit('language-changed', language);
    }

    getLanguage (): Language {
        return this.language;
    }

    isRtl (): boolean {
        return this.language === 'ar';
    }

    /** Debug convenience used by the L hotkey. */
    toggle (): void {
        this.setLanguage(this.language === 'en' ? 'ar' : 'en');
    }
}

export const I18n = new I18nSystem();

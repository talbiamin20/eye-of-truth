import Phaser from 'phaser';

/** Every action the player can put on another key (Settings, Controls). */
export type ControlAction = 'up' | 'down' | 'left' | 'right' | 'dash' | 'attack' | 'interact' | 'map';

export const CONTROL_ACTIONS: readonly ControlAction[] = ['up', 'down', 'left', 'right', 'dash', 'attack', 'interact', 'map'];

const KEYS = Phaser.Input.Keyboard.KeyCodes;

const DEFAULTS: Record<ControlAction, number> = {
    up: KEYS.W,
    down: KEYS.S,
    left: KEYS.A,
    right: KEYS.D,
    dash: KEYS.SHIFT,
    attack: KEYS.SPACE,
    interact: KEYS.E,
    map: KEYS.TAB
};

/** Keys that stay fixed: Esc pauses, M mutes, the arrows always move. */
const RESERVED = [KEYS.ESC, KEYS.M, KEYS.UP, KEYS.DOWN, KEYS.LEFT, KEYS.RIGHT, KEYS.ENTER];

const STORAGE_KEY = 'eye-of-truth-controls';

/** Key code to a short printable name ('SHIFT' -> 'Shift', 'W' -> 'W'). */
const NAMES = new Map<number, string>(Object.entries(KEYS).map(([name, code]) => [code as number, prettyName(name)]));

/**
 * The player's key bindings, saved to localStorage. The InputSystem reads the
 * codes, menus and tutorial texts read the names, and `changed` is emitted
 * after a rebind so a running stage picks up the new key at once.
 */
class ControlsStore {
    readonly events = new Phaser.Events.EventEmitter();
    private codes: Record<ControlAction, number> = { ...DEFAULTS };

    load (): void {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            // JSON.parse returns any; only known actions with numeric codes are used.
            const saved = raw ? JSON.parse(raw) as Partial<Record<ControlAction, number>> : {};
            for (const action of CONTROL_ACTIONS) {
                const code = saved[action];
                if (typeof code === 'number' && NAMES.has(code) && !RESERVED.includes(code)) {
                    this.codes[action] = code;
                }
            }
        } catch {
            // Storage disabled: the defaults stay.
        }
    }

    code (action: ControlAction): number {
        return this.codes[action];
    }

    /** The key's name as the player sees it on a keycap. */
    label (action: ControlAction): string {
        return NAMES.get(this.codes[action]) ?? '?';
    }

    /**
     * Puts `action` on `code`. A key another action used is swapped onto it,
     * so no two actions share a key. Fixed keys are refused (returns false).
     */
    bind (action: ControlAction, code: number): boolean {
        if (RESERVED.includes(code) || !NAMES.has(code)) {
            return false;
        }
        const other = CONTROL_ACTIONS.find((entry) => entry !== action && this.codes[entry] === code);
        if (other) {
            this.codes[other] = this.codes[action];
        }
        this.codes[action] = code;
        this.save();
        return true;
    }

    resetDefaults (): void {
        this.codes = { ...DEFAULTS };
        this.save();
    }

    /** Replaces `{up}`, `{dash}`... in a translated line with the current key names. */
    fill (text: string): string {
        return text.replace(/\{(\w+)\}/g, (match, name: string) =>
            (CONTROL_ACTIONS as readonly string[]).includes(name) ? this.label(name as ControlAction) : match);
    }

    private save (): void {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.codes));
        } catch {
            // Storage disabled: the binding still works for this visit.
        }
        this.events.emit('changed');
    }
}

function prettyName (name: string): string {
    if (name.length <= 1) {
        return name;
    }
    if (name.startsWith('NUMPAD_')) {
        return `Num ${name.slice(7)}`;
    }
    const words = name.split('_').map((word) => word.charAt(0) + word.slice(1).toLowerCase());
    return words.join(' ');
}

export const Controls = new ControlsStore();

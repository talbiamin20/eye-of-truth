import Phaser from 'phaser';
import { I18n } from './I18n';

/** What is drawn after a label: a volume bar, an on/off box, or two arrows. */
export type MenuValue =
    | { kind: 'bar'; get: () => number }
    | { kind: 'toggle'; get: () => boolean }
    | { kind: 'arrows' }
    /** A word after the label (difficulty name, a key name). */
    | { kind: 'text'; get: () => string };

export type MenuItem = {
    /** I18n key of the label. */
    key: string;
    /** Enter, Space, E or a click. */
    select?: () => void;
    /** Left / right (-1 / 1). A click on an item without `select` adjusts by 1. */
    adjust?: (direction: number) => void;
    value?: MenuValue;
};

export type MenuOptions = {
    x: number;
    y: number;
    spacing: number;
    fontSize: number;
    /** Esc. */
    onBack?: () => void;
    startIndex?: number;
};

// Presentation, in screen pixels (menus run at zoom 1).
const COLOR_IDLE = '#b9b3cc';
const COLOR_SELECTED = '#ffe9a8';
const VALUE_COLOR = 0xffe9a8;
const VALUE_DIM = 0x4a4560;
const VALUE_GAP = 28;
const BAR_SEGMENTS = 10;
const BAR_SEGMENT_W = 18;
const BAR_SEGMENT_GAP = 4;
const BAR_H = 16;
const TOGGLE_SIZE = 22;
const ARROW_SIZE = 10;
const ARROW_SPAN = 60;
const SELECTED_SCALE = 1.08;

/**
 * A keyboard menu (arrows or WASD, Enter / Space / E, Esc), also usable with
 * the mouse. Labels are I18n keys; a scene rebuilds its menu when the language
 * changes, because Phaser fixes a Text's direction when it is created.
 * Moving and choosing are announced on the game emitter (`menu-move`,
 * `menu-select`) so the audio system can play a sound.
 */
export class MenuList {
    private readonly scene: Phaser.Scene;
    private readonly items: MenuItem[];
    private readonly options: MenuOptions;
    private readonly texts: Phaser.GameObjects.Text[] = [];
    private readonly values: Phaser.GameObjects.Graphics;
    /** Text values by row, made the first time they are drawn. */
    private readonly valueTexts = new Map<number, Phaser.GameObjects.Text>();
    private index: number;
    private enabled = true;

    private readonly onKey = (event: KeyboardEvent): void => {
        if (!this.enabled) {
            return;
        }
        this.handleKey(event.code, event.repeat);
    };

    constructor (scene: Phaser.Scene, items: MenuItem[], options: MenuOptions) {
        this.scene = scene;
        this.items = items;
        this.options = options;
        this.index = Phaser.Math.Clamp(options.startIndex ?? 0, 0, items.length - 1);
        this.values = scene.add.graphics();

        items.forEach((item, i) => this.texts.push(this.buildText(item, i)));
        this.refresh();

        scene.input.keyboard?.on('keydown', this.onKey);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.input.keyboard?.off('keydown', this.onKey);
        });
    }

    get selectedIndex (): number {
        return this.index;
    }

    /** A menu under another one (Settings over Pause) stops listening. */
    setEnabled (enabled: boolean): void {
        this.enabled = enabled;
    }

    /** Redraws the highlight and the value graphics (after a value changed). */
    refresh (): void {
        this.texts.forEach((text, i) => {
            const selected = i === this.index;
            text.setColor(selected ? COLOR_SELECTED : COLOR_IDLE).setScale(selected ? SELECTED_SCALE : 1);
        });
        this.drawValues();
    }

    private handleKey (code: string, repeat: boolean): void {
        if (code === 'ArrowUp' || code === 'KeyW') {
            this.move(-1);
        } else if (code === 'ArrowDown' || code === 'KeyS') {
            this.move(1);
        } else if (code === 'ArrowLeft' || code === 'KeyA') {
            this.adjust(I18n.isRtl() ? 1 : -1);
        } else if (code === 'ArrowRight' || code === 'KeyD') {
            this.adjust(I18n.isRtl() ? -1 : 1);
        } else if (!repeat && (code === 'Enter' || code === 'Space' || code === 'KeyE')) {
            this.activate();
        } else if (!repeat && code === 'Escape') {
            this.options.onBack?.();
        }
    }

    private move (step: number): void {
        this.index = Phaser.Math.Wrap(this.index + step, 0, this.items.length);
        this.scene.game.events.emit('menu-move');
        this.refresh();
    }

    private adjust (direction: number): void {
        const item = this.items[this.index];
        if (!item.adjust) {
            return;
        }
        item.adjust(direction);
        this.scene.game.events.emit('menu-move');
        if (this.scene.sys.isActive()) {
            this.refresh();
        }
    }

    private activate (): void {
        const item = this.items[this.index];
        this.scene.game.events.emit('menu-select');
        if (item.select) {
            item.select();
        } else {
            item.adjust?.(1);
        }
        if (this.scene.sys.isActive()) {
            this.refresh();
        }
    }

    private buildText (item: MenuItem, i: number): Phaser.GameObjects.Text {
        const { x, y, spacing, fontSize } = this.options;
        const rtl = I18n.isRtl();
        const hasValue = item.value !== undefined;
        // With a value: the label sits on the reading-start side of the centre.
        const labelX = hasValue ? x + (rtl ? VALUE_GAP : -VALUE_GAP) : x;
        const originX = hasValue ? (rtl ? 0 : 1) : 0.5;

        const text = this.scene.add.text(labelX, y + i * spacing, I18n.t(item.key), {
            fontFamily: 'Cairo',
            fontStyle: 'bold',
            fontSize: `${fontSize}px`,
            color: COLOR_IDLE,
            rtl
        }).setOrigin(originX, 0.5);

        text.setInteractive({ useHandCursor: true });
        text.on('pointerover', () => {
            if (this.enabled && this.index !== i) {
                this.index = i;
                this.refresh();
            }
        });
        text.on('pointerdown', () => {
            if (this.enabled) {
                this.index = i;
                this.activate();
            }
        });
        return text;
    }

    private drawTextValue (row: number, value: string, x: number, rowY: number, rtl: boolean): void {
        let text = this.valueTexts.get(row);
        if (!text) {
            text = this.scene.add.text(x, rowY, '', {
                fontFamily: 'Cairo', fontStyle: 'bold', fontSize: `${this.options.fontSize}px`, color: '#ffe9a8', rtl
            }).setOrigin(rtl ? 1 : 0, 0.5);
            this.valueTexts.set(row, text);
        }
        text.setText(value).setAlpha(row === this.index ? 1 : 0.75);
    }

    private drawValues (): void {
        const g = this.values.clear();
        const { x, y, spacing } = this.options;
        const rtl = I18n.isRtl();

        this.items.forEach((item, i) => {
            const value = item.value;
            if (!value) {
                return;
            }
            const rowY = y + i * spacing;
            if (value.kind === 'text') {
                this.drawTextValue(i, value.get(), rtl ? x - VALUE_GAP : x + VALUE_GAP, rowY, rtl);
                return;
            }
            // The value sits on the reading-end side of the centre.
            const startX = rtl ? x - VALUE_GAP - valueWidth(value) : x + VALUE_GAP;
            drawValue(g, value, startX, rowY, rtl);
        });
    }
}

function valueWidth (value: MenuValue): number {
    if (value.kind === 'text') {
        return 0;
    }
    if (value.kind === 'bar') {
        return BAR_SEGMENTS * (BAR_SEGMENT_W + BAR_SEGMENT_GAP) - BAR_SEGMENT_GAP;
    }
    return value.kind === 'toggle' ? TOGGLE_SIZE : ARROW_SPAN;
}

function drawValue (g: Phaser.GameObjects.Graphics, value: MenuValue, left: number, rowY: number, rtl: boolean): void {
    if (value.kind === 'bar') {
        const filled = Math.round(value.get() * BAR_SEGMENTS);
        for (let s = 0; s < BAR_SEGMENTS; s++) {
            // In Arabic the bar fills from the right, like the reading direction.
            const slot = rtl ? BAR_SEGMENTS - 1 - s : s;
            g.fillStyle(s < filled ? VALUE_COLOR : VALUE_DIM, 1);
            g.fillRect(left + slot * (BAR_SEGMENT_W + BAR_SEGMENT_GAP), rowY - BAR_H / 2, BAR_SEGMENT_W, BAR_H);
        }
        return;
    }

    if (value.kind === 'toggle') {
        g.lineStyle(3, VALUE_COLOR, 1);
        g.strokeRect(left, rowY - TOGGLE_SIZE / 2, TOGGLE_SIZE, TOGGLE_SIZE);
        if (value.get()) {
            g.fillStyle(VALUE_COLOR, 1);
            g.fillRect(left + 5, rowY - TOGGLE_SIZE / 2 + 5, TOGGLE_SIZE - 10, TOGGLE_SIZE - 10);
        }
        return;
    }

    if (value.kind === 'text') {
        return;
    }
    g.fillStyle(VALUE_COLOR, 1);
    g.fillTriangle(left, rowY, left + ARROW_SIZE, rowY - ARROW_SIZE, left + ARROW_SIZE, rowY + ARROW_SIZE);
    const right = left + ARROW_SPAN;
    g.fillTriangle(right, rowY, right - ARROW_SIZE, rowY - ARROW_SIZE, right - ARROW_SIZE, rowY + ARROW_SIZE);
}

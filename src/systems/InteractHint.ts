import Phaser from 'phaser';
import { I18n } from './I18n';

// Screen pixels. The hint is UI text, so it stays at zoom 1 and keeps the font sharp.
const FONT_SIZE = 14;
const OFFSET_Y = 34;

/** A world position the hint points at, or null when nothing is in range. */
export type HintTarget = { x: number; y: number } | null;

/**
 * A key prompt above something in the world: "Talk: E" over an NPC, "Hold: E"
 * over the star point. It lives in the UI scene for sharp text and is placed
 * by converting the target's world position with the world camera every frame.
 */
export class InteractHint {
    private readonly scene: Phaser.Scene;
    private readonly world: Phaser.Scene;
    /** The I18n key of the prompt. */
    private readonly textKey: string;
    private text: Phaser.GameObjects.Text | null = null;
    private target: HintTarget = null;
    /** The direction the current Text object was built for. */
    private builtRtl: boolean | null = null;

    constructor (scene: Phaser.Scene, world: Phaser.Scene, textKey = 'tut.talk') {
        this.scene = scene;
        this.world = world;
        this.textKey = textKey;
        this.build();
    }

    setTarget (target: HintTarget): void {
        this.target = target;
    }

    /** Phaser applies the RTL setup only when a Text is created, so rebuild. */
    refreshLanguage (): void {
        if (I18n.isRtl() !== this.builtRtl) {
            this.build();
        }
    }

    /** `hidden` is used while a dialogue is open; the target is kept. */
    update (hidden: boolean): void {
        const text = this.text;
        const target = this.target;
        if (!text) {
            return;
        }

        if (!target || hidden) {
            text.setVisible(false);
            return;
        }

        const camera = this.world.cameras.main;
        text.setPosition(
            Math.round((target.x - camera.worldView.x) * camera.zoom),
            Math.round((target.y - camera.worldView.y) * camera.zoom - OFFSET_Y)
        );
        text.setVisible(true);
    }

    private build (): void {
        this.text?.destroy();

        const rtl = I18n.isRtl();
        this.builtRtl = rtl;
        this.text = this.scene.add
            .text(0, 0, I18n.t(this.textKey), {
                fontFamily: 'Cairo',
                fontSize: `${FONT_SIZE}px`,
                color: '#ffffff',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                padding: { x: 5, y: 2 },
                rtl
            })
            .setOrigin(0.5, 1)
            .setVisible(false);
    }
}

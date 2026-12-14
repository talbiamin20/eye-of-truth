import Phaser from 'phaser';
import { LANTERN_GROW_MS, LANTERN_RADIUS, LANTERN_RADIUS_DIM } from '../config';

/** Texture of the soft hole: clear in the middle, black at the edge. */
const HOLE_TEXTURE = 'light_hole';
const HOLE_SIZE = 256;
/** Far enough past any stage edge (world pixels) for the black frame. */
const FRAME_REACH = 4000;
/** Above every map layer and character, below nothing in the world. */
const DARKNESS_DEPTH = 200000;
/** Slightly see-through, so the walls far away are still a hint. */
const DARKNESS_ALPHA = 0.96;
/** The item id that turns the dim light into the full lantern. */
const LANTERN_ITEM = 'lantern';

/**
 * The dark of an interior stage (`dark: true`, stage 3). The world is covered
 * in black except a soft circle around the king: LANTERN_RADIUS_DIM at first,
 * LANTERN_RADIUS once Dorrin has given the lantern (`item-given` with
 * `lantern`). This is the plan's fallback to Phaser lights: one image and four
 * rectangles, so it costs nothing per frame but a move.
 */
export class Darkness {
    private readonly scene: Phaser.Scene;
    private readonly root: Phaser.GameObjects.Container;
    private readonly hole: Phaser.GameObjects.Image;
    private readonly frame: Phaser.GameObjects.Rectangle[];
    private readonly light = { radius: LANTERN_RADIUS_DIM };

    private readonly onItemGiven = (item: string): void => {
        if (item !== LANTERN_ITEM) {
            return;
        }
        this.scene.tweens.add({
            targets: this.light,
            radius: LANTERN_RADIUS,
            duration: LANTERN_GROW_MS,
            ease: 'Sine.easeOut',
            onUpdate: () => this.layout()
        });
    };

    constructor (scene: Phaser.Scene) {
        this.scene = scene;
        createHoleTexture(scene);

        this.hole = scene.add.image(0, 0, HOLE_TEXTURE);
        this.frame = [0, 1, 2, 3].map(() => scene.add.rectangle(0, 0, 1, 1, 0x000000).setOrigin(0, 0));
        this.root = scene.add.container(0, 0, [this.hole, ...this.frame])
            .setDepth(DARKNESS_DEPTH)
            .setAlpha(DARKNESS_ALPHA);
        this.layout();

        scene.events.on('item-given', this.onItemGiven);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.events.off('item-given', this.onItemGiven);
        });
    }

    /** Called every frame with the king's position. */
    follow (x: number, y: number): void {
        this.root.setPosition(x, y);
    }

    /** Sizes the hole to the light and closes the frame around it. */
    private layout (): void {
        const r = this.light.radius;
        this.hole.setDisplaySize(r * 2, r * 2);
        const [top, bottom, left, right] = this.frame;
        top.setPosition(-FRAME_REACH, -FRAME_REACH).setSize(FRAME_REACH * 2, FRAME_REACH - r);
        bottom.setPosition(-FRAME_REACH, r).setSize(FRAME_REACH * 2, FRAME_REACH - r);
        left.setPosition(-FRAME_REACH, -r).setSize(FRAME_REACH - r, r * 2);
        right.setPosition(r, -r).setSize(FRAME_REACH - r, r * 2);
    }
}

/** Made once per game: black with a radial hole cut out of it. */
function createHoleTexture (scene: Phaser.Scene): void {
    if (scene.textures.exists(HOLE_TEXTURE)) {
        return;
    }

    const texture = scene.textures.createCanvas(HOLE_TEXTURE, HOLE_SIZE, HOLE_SIZE);
    const ctx = texture?.getContext();
    if (!texture || !ctx) {
        return;
    }

    const half = HOLE_SIZE / 2;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, HOLE_SIZE, HOLE_SIZE);
    ctx.globalCompositeOperation = 'destination-out';
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
    gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.9)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, HOLE_SIZE, HOLE_SIZE);
    texture.refresh();
}

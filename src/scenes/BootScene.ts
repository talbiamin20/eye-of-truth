import Phaser from 'phaser';
import { characters, idleSheet, walkSheet } from '../data/characters';
import { STAGES } from '../data/stages';
import { AUDIO_FILES, GameAudio } from '../systems/AudioSystem';
import { Debug } from '../systems/Debug';
import { GameState } from '../systems/GameState';
import { Settings } from '../systems/Settings';
import { tiledMapKey } from '../systems/TiledStageLoader';
import { createPlaceholderTextures } from '../systems/PlaceholderTextures';
import { Controls } from '../systems/Controls';
import { THIEF_ANIMATION, THIEF_TEXTURE } from '../entities/Thief';
import { TITLE_BG_FILE, TITLE_BG_TEXTURE } from '../systems/TitleBackdrop';
import { KINGDOM_PICTURE_KEY } from '../systems/KingdomArt';

/** Single images outside the character sheets: texture key and file under public/. */
const ITEM_IMAGES: Record<string, string> = {
    key: 'assets/items/key.png',
    arrow: 'assets/items/arrow.png',
    heart_potion: 'assets/items/heart_potion.png',
    [TITLE_BG_TEXTURE]: TITLE_BG_FILE,
    [KINGDOM_PICTURE_KEY]: 'assets/map/kingdom_map.jpg'
};

// The loading bar, in screen pixels.
const LOAD_BAR_W = 400;
const LOAD_BAR_H = 6;
const LOAD_BAR_COLOR = 0xffe9a8;

/**
 * Loads the character sheets, generates the placeholder textures, waits until
 * the Cairo font is really available, then starts the game. A font from CSS
 * loads lazily, and a Text object drawn before it arrives keeps the fallback
 * font, so the font must be loaded before the first text appears.
 */
export class BootScene extends Phaser.Scene {
    constructor () {
        super('Boot');
    }

    /** Only the characters with an entry in characters data are downloaded. */
    preload (): void {
        this.showProgress();
        for (const [key, file] of Object.entries(AUDIO_FILES)) {
            this.load.audio(key, file);
        }

        for (const [key, file] of Object.entries(ITEM_IMAGES)) {
            this.load.image(key, file);
        }

        this.preloadTiledStages();
        // Pip's run: the Hyena sheet, two 14x13 frames (phase 5 thief).
        this.load.spritesheet('chest', 'assets/items/chest.png', { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet(THIEF_TEXTURE, 'assets/characters/pip/spritesheet.png', { frameWidth: 14, frameHeight: 13 });

        for (const character of Object.values(characters)) {
            const frame = {
                frameWidth: character.frameWidth,
                frameHeight: character.frameHeight
            };
            const folder = `assets/characters/${character.folder}`;

            this.load.spritesheet(walkSheet(character.id), `${folder}/${character.walkFile}`, frame);
            this.load.spritesheet(idleSheet(character.id), `${folder}/idle.png`, frame);
        }
    }

    /** A thin code-drawn bar while the files (mostly music) download. */
    private showProgress (): void {
        const { width, height } = this.scale;
        const bar = this.add.rectangle(width / 2 - LOAD_BAR_W / 2, height / 2, 0, LOAD_BAR_H, LOAD_BAR_COLOR).setOrigin(0, 0.5);
        this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
            bar.width = LOAD_BAR_W * value;
        });
    }

    /** Every stage drawn in Tiled: its map and the tileset images it names. */
    private preloadTiledStages (): void {
        for (const stage of Object.values(STAGES)) {
            if (!stage.tiled) {
                continue;
            }

            this.load.tilemapTiledJSON(tiledMapKey(stage.id), stage.tiled.file);
            for (const tileset of stage.tiled.tilesets) {
                if (tileset.file) {
                    this.load.image(tileset.texture, tileset.file);
                }
            }
        }
    }

    create (): void {
        createPlaceholderTextures(this);
        this.createCharacterAnimations();
        if (!this.anims.exists(THIEF_ANIMATION)) {
            this.anims.create({ key: THIEF_ANIMATION, frames: this.anims.generateFrameNumbers(THIEF_TEXTURE, { frames: [0, 1] }), frameRate: 10, repeat: -1 });
        }
        void this.loadFontsThenStart();
    }

    /**
     * The Animation Manager is global and outlives this scene, so an animation
     * that already exists is left alone instead of logging a duplicate warning.
     */
    private createCharacterAnimations (): void {
        for (const character of Object.values(characters)) {
            for (const animation of Object.values(character.animations)) {
                if (this.anims.exists(animation.key)) {
                    continue;
                }

                this.anims.create({
                    key: animation.key,
                    frames: this.anims.generateFrameNumbers(animation.texture, {
                        frames: animation.frames
                    }),
                    frameRate: animation.frameRate,
                    repeat: animation.repeat
                });
            }
        }
    }

    private async loadFontsThenStart (): Promise<void> {
        // The sample text tells the FontFace API which glyphs (and subsets) to load.
        await Promise.all([
            document.fonts.load('400 32px "Cairo"', 'Eye of Truth'),
            document.fonts.load('700 32px "Cairo"', 'Eye of Truth'),
            document.fonts.load('400 32px "Cairo"', 'عين الحقيقة')
        ]);

        // Booting is a new game: no point is lit yet.
        GameState.reset();
        Settings.load();
        Controls.load();
        GameAudio.init(this.game);

        // `?debug&stage=<id>` or `&hero=<id>` jumps straight into play; otherwise the title.
        this.scene.start(Debug.stageFromUrl() || Debug.heroFromUrl() ? 'Stage' : 'Title');
    }
}

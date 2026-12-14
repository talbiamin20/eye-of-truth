import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, KINGDOM_MAP_PULSE_MS } from '../config';
import { KINGDOM_MAP, MAP_VERTICES, litVertices, starLines } from '../data/kingdomMap';
import { Controls } from '../systems/Controls';
import { GameState } from '../systems/GameState';
import { I18n } from '../systems/I18n';
import { drawKingdom, placePosition } from '../systems/KingdomArt';

/** What the Stage hands over: the stage being played (its place is marked). */
export type KingdomMapData = { stageId: string };

/**
 * The full kingdom map in play (phase 6, the map key, Tab by default): the
 * five places, which ones are done, the star lines drawn so far, and "you are
 * here". The Stage and its HUD pause underneath; the map key or Esc closes it.
 */
export class KingdomMapScene extends Phaser.Scene {
    private stageId = '';
    private closing = false;

    private readonly onKey = (event: KeyboardEvent): void => {
        if (event.code === 'Escape' || event.keyCode === Controls.code('map')) {
            event.preventDefault();
            this.close();
        }
    };

    constructor () {
        super('KingdomMap');
    }

    create (data: KingdomMapData): void {
        this.stageId = data.stageId;
        this.closing = false;
        drawKingdom(this, GameState.activatedPoints);

        const lit = litVertices(GameState.activatedPoints);
        const lines = this.add.graphics().lineStyle(4, 0xffe9a8, 0.9);
        for (const [from, to] of starLines(lit)) {
            const a = MAP_VERTICES[from];
            const b = MAP_VERTICES[to];
            lines.lineBetween(a.x * KINGDOM_MAP.scale, a.y * KINGDOM_MAP.scale, b.x * KINGDOM_MAP.scale, b.y * KINGDOM_MAP.scale);
        }
        this.markHere();

        const rtl = I18n.isRtl();
        this.add.text(rtl ? GAME_WIDTH - 32 : 32, 24, I18n.t('kmap.title'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '40px', color: '#ffd75e', stroke: '#1a1226', strokeThickness: 8, rtl
        }).setOrigin(rtl ? 1 : 0, 0);
        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 20, Controls.fill(I18n.t('kmap.close')), {
            fontFamily: 'Cairo', fontSize: '22px', color: '#fff4c2', stroke: '#1a1226', strokeThickness: 5, rtl
        }).setOrigin(0.5, 1);

        this.cameras.main.fadeIn(150);
        this.input.keyboard?.on('keydown', this.onKey);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.keyboard?.off('keydown', this.onKey));
    }

    /** A pulsing ring and a "You are here" flag on the current place. */
    private markHere (): void {
        const p = placePosition(this.stageId);
        if (!p) {
            return;
        }
        const ring = this.add.circle(p.x, p.y, 40).setFillStyle().setStrokeStyle(5, 0xff6b6b, 1);
        this.tweens.add({ targets: ring, scale: 1.3, alpha: 0.5, duration: KINGDOM_MAP_PULSE_MS, yoyo: true, repeat: -1 });
        this.add.text(p.x + 52, p.y - 6, I18n.t('kmap.here'), {
            fontFamily: 'Cairo', fontStyle: 'bold', fontSize: '22px', color: '#ffffff', backgroundColor: '#c0392b',
            padding: { x: 10, y: 4 }, rtl: I18n.isRtl()
        }).setOrigin(0, 0.5);
    }

    private close (): void {
        if (this.closing) {
            return;
        }
        this.closing = true;
        this.scene.resume('Stage');
        this.scene.resume('UI');
        this.scene.get('Stage').events.emit('kingdom-map-closed');
        this.scene.stop();
    }
}

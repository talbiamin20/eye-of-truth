import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { Controls } from './Controls';
import type { ControlAction } from './Controls';
import { I18n } from './I18n';
import type { TrainingLesson } from './TrainingCoach';

// Screen pixels (UI scene, zoom 1). Presentation values.
const BOX_W = 900;
const BOX_H = 262;
const BOX_TOP = 96;
const PANEL = 0x140f22;
const GOLD = 0xffd75e;
const GREEN = 0x7be07b;
const CAP_H = 54;
const CAP_GAP = 14;
const CAP_PAD = 22;

/**
 * The big tutorial box of the training ground (phase 6): lesson count, the
 * instruction in large letters, the keys drawn as keycaps, a skip hint, and a
 * green tick when the lesson is done. Rebuilt for each lesson (rare), so a
 * language change or a new key binding is always shown right.
 */
export class TrainingBox {
    private readonly scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container | null = null;
    private lesson: TrainingLesson | null = null;
    private index = 0;
    private total = 0;

    constructor (scene: Phaser.Scene, world: Phaser.Scene) {
        this.scene = scene;
        const onLesson = (index: number, total: number, lesson: TrainingLesson): void => {
            this.index = index;
            this.total = total;
            this.lesson = lesson;
            this.build(false);
        };
        const onDone = (): void => this.build(true);
        world.events.on('training-lesson', onLesson);
        world.events.on('training-lesson-done', onDone);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            world.events.off('training-lesson', onLesson);
            world.events.off('training-lesson-done', onDone);
        });
    }

    refreshLanguage (): void {
        if (this.lesson) {
            this.build(false);
        }
    }

    private build (done: boolean): void {
        const lesson = this.lesson;
        this.container?.destroy();
        if (!lesson) {
            return;
        }
        const rtl = I18n.isRtl();
        const c = this.scene.add.container(GAME_WIDTH / 2, BOX_TOP);
        this.container = c;

        const g = this.scene.add.graphics();
        g.fillStyle(0x000000, 0.45).fillRoundedRect(-BOX_W / 2 + 6, 8, BOX_W, BOX_H, 18);
        g.fillStyle(PANEL, 0.94).fillRoundedRect(-BOX_W / 2, 0, BOX_W, BOX_H, 18);
        g.lineStyle(3, done ? GREEN : GOLD, 1).strokeRoundedRect(-BOX_W / 2, 0, BOX_W, BOX_H, 18);
        g.lineStyle(1, done ? GREEN : GOLD, 0.35).strokeRoundedRect(-BOX_W / 2 + 8, 8, BOX_W - 16, BOX_H - 16, 12);
        for (let i = 0; i < this.total; i++) {
            const x = -((this.total - 1) * 22) / 2 + i * 22;
            g.fillStyle(i < this.index || (done && i === this.index) ? GREEN : i === this.index ? GOLD : 0x4a4060, 1)
                .fillCircle(x, BOX_H - 22, 6);
        }
        c.add(g);

        const small = { fontFamily: 'Cairo', fontSize: '20px', color: '#ffd75e', fontStyle: 'bold', rtl };
        c.add(this.scene.add.text(-BOX_W / 2 + 28, 18, I18n.t('train.title'), small).setOrigin(0, 0));
        const count = I18n.t('train.lesson').replace('{n}', String(this.index + 1)).replace('{total}', String(this.total));
        c.add(this.scene.add.text(BOX_W / 2 - 28, 18, count, { ...small, color: '#cfc6e6' }).setOrigin(1, 0));

        const line = done ? I18n.t('train.good') : Controls.fill(I18n.t(lesson.text));
        c.add(this.scene.add.text(0, 84, line, {
            fontFamily: 'Cairo', fontSize: '34px', fontStyle: 'bold', color: done ? '#7be07b' : '#ffffff',
            align: 'center', wordWrap: { width: BOX_W - 80 }, stroke: '#000000', strokeThickness: 4, rtl
        }).setOrigin(0.5));

        this.addKeycaps(c, lesson.keys, done);
        c.add(this.scene.add.text(BOX_W / 2 - 28, BOX_H - 34, I18n.t('train.skip'), {
            fontFamily: 'Cairo', fontSize: '16px', color: '#9a90b8', rtl
        }).setOrigin(1, 0.5));

        c.setScale(0.9).setAlpha(0);
        this.scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 220, ease: 'Back.easeOut' });
    }

    private addKeycaps (c: Phaser.GameObjects.Container, keys: TrainingLesson['keys'], done: boolean): void {
        const labels = keys.map((key) => keyLabel(key));
        const caps = labels.map((label) => this.scene.add.text(0, 0, label, {
            fontFamily: 'Cairo', fontSize: '24px', fontStyle: 'bold', color: '#1a1226'
        }).setOrigin(0.5));
        const widths = caps.map((cap) => Math.max(CAP_H, cap.width + CAP_PAD * 2));
        const total = widths.reduce((sum, w) => sum + w, 0) + CAP_GAP * (caps.length - 1);
        let x = -total / 2;
        const y = 178;
        const g = this.scene.add.graphics();
        c.add(g);
        caps.forEach((cap, i) => {
            const w = widths[i];
            g.fillStyle(0x6b5a2a, 1).fillRoundedRect(x, y - CAP_H / 2 + 5, w, CAP_H, 10);
            g.fillStyle(done ? GREEN : 0xfff1c4, 1).fillRoundedRect(x, y - CAP_H / 2, w, CAP_H - 4, 10);
            cap.setPosition(x + w / 2, y - 2);
            c.add(cap);
            x += w + CAP_GAP;
        });
    }
}

function keyLabel (key: ControlAction | 'mouse' | 'esc' | 'arrows'): string {
    switch (key) {
        case 'mouse':
            return I18n.t('key.mouse');
        case 'esc':
            return 'Esc';
        case 'arrows':
            return I18n.t('key.arrows');
        default:
            return Controls.label(key);
    }
}

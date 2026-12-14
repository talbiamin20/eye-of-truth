import Phaser from 'phaser';
import { CHEST_OPEN_RANGE, DOOR_FADE_MS, TILE_SIZE } from '../config';
import type { King } from '../entities/King';
import type { StageWall, TilePoint } from './StageLoader';

/** Stepping into `zone` takes the king to `to` (tile coordinates). */
export type StageDoor = { zone: StageWall; to: TilePoint };

/** A treasure chest that opens after the stage event `after` (phase 6 side quest). */
export type StageChest = TilePoint & { after: string; coins: number };

/** Doors, camera rooms and the side-quest chest of a stage (all optional). */
export type StageSideRooms = {
    doors?: StageDoor[];
    /** The camera stays inside the room the king is in (the cave is not seen from the road). */
    rooms?: StageWall[];
    chest?: StageChest;
};

/**
 * Side rooms (phase 6): the farmhouse door on the stage 1 road leads to a cave
 * under the map, and a hole in the cave leads back. The camera is kept inside
 * the room the king stands in. The chest opens once its event fired: coins and
 * a free power pick (`chest-opened`, `level-up`).
 */
export class SideRooms {
    private readonly scene: Phaser.Scene;
    private readonly king: King;
    private readonly doors: StageDoor[];
    private readonly rooms: Phaser.Geom.Rectangle[];
    private readonly chest: Phaser.GameObjects.Image | null = null;
    /** The "locked" line shows once per visit to the chest. */
    private lockedShown = false;
    private readonly chestData: StageChest | null;
    private room: Phaser.Geom.Rectangle | null = null;
    private travelling = false;
    private chestReady = false;
    private chestOpen = false;

    constructor (scene: Phaser.Scene, king: King, data: StageSideRooms) {
        this.scene = scene;
        this.king = king;
        this.doors = data.doors ?? [];
        this.rooms = (data.rooms ?? []).map((r) =>
            new Phaser.Geom.Rectangle(r.x * TILE_SIZE, r.y * TILE_SIZE, r.w * TILE_SIZE, r.h * TILE_SIZE));
        this.chestData = data.chest ?? null;
        if (this.chestData) {
            const c = this.chestData;
            // Frame 0 is the closed chest, frame 1 the open one (BootScene).
            this.chest = scene.add.image(c.x * TILE_SIZE + TILE_SIZE / 2, c.y * TILE_SIZE + TILE_SIZE, 'chest', 0)
                .setOrigin(0.5, 1).setDepth(c.y * TILE_SIZE + TILE_SIZE);
            // The scene's emitter outlives this object: drop the listener at shutdown.
            const unlock = (): void => { this.chestReady = true; };
            scene.events.once(c.after, unlock);
            scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(c.after, unlock));
        }
    }

    update (): void {
        if (this.travelling) {
            return;
        }
        const { x, y } = this.king;
        for (const door of this.doors) {
            const z = door.zone;
            if (x >= z.x * TILE_SIZE && x < (z.x + z.w) * TILE_SIZE && y > z.y * TILE_SIZE && y <= (z.y + z.h) * TILE_SIZE) {
                this.travel(door.to);
                return;
            }
        }
        this.keepCameraInRoom();
        this.checkChest();
    }

    private travel (to: TilePoint): void {
        this.travelling = true;
        const camera = this.scene.cameras.main;
        camera.fadeOut(DOOR_FADE_MS);
        this.scene.events.emit('door-used');
        this.scene.time.delayedCall(DOOR_FADE_MS, () => {
            this.king.setPosition(to.x * TILE_SIZE + TILE_SIZE / 2, to.y * TILE_SIZE + TILE_SIZE);
            this.keepCameraInRoom();
            camera.fadeIn(DOOR_FADE_MS);
            this.travelling = false;
        });
    }

    private keepCameraInRoom (): void {
        const room = this.rooms.find((r) => r.contains(this.king.x, this.king.y - 2)) ?? null;
        if (room && room !== this.room) {
            this.room = room;
            this.scene.cameras.main.setBounds(room.x, room.y, room.width, room.height);
        }
    }

    private checkChest (): void {
        const chest = this.chest;
        const data = this.chestData;
        if (!chest || !data || this.chestOpen) {
            return;
        }
        if (Phaser.Math.Distance.Between(chest.x, chest.y - 4, this.king.x, this.king.y) > CHEST_OPEN_RANGE) {
            this.lockedShown = false;
            return;
        }
        if (!this.chestReady) {
            if (!this.lockedShown) {
                this.lockedShown = true;
                this.scene.events.emit('hud-message', 'side.chest_locked', 1800);
            }
            return;
        }
        this.chestOpen = true;
        chest.setFrame(1);
        this.scene.events.emit('chest-opened', chest.x, chest.y - 8, data.coins);
        this.scene.events.emit('hud-message', 'side.chest_open', 2500);
        this.scene.events.emit('level-up');
    }
}

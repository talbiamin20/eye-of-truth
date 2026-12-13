import type { StageData } from '../../systems/StageLoader';
import stage1Json from './stage1.json?raw';
import testRoomJson from './test_room.json?raw';
import tiledTestJson from './tiled_test.json?raw';

/** Where a normal load starts until the title screen exists. */
export const DEFAULT_STAGE_ID = 'test_room';

// JSON.parse returns any; StageLoader owns the shape of stage data.
const testRoom = JSON.parse(testRoomJson) as StageData;
const stage1 = JSON.parse(stage1Json) as StageData;
/** Debug-only test of the Tiled loader with code-drawn tiles (Task 2.8). */
const tiledTest = JSON.parse(tiledTestJson) as StageData;

/**
 * Every stage the game can load. The keys come from the id inside each file, so
 * a stage is added by dropping a file here and adding one line.
 */
export const STAGES: Record<string, StageData> = {
    [testRoom.id]: testRoom,
    [stage1.id]: stage1,
    [tiledTest.id]: tiledTest
};

/** Throws on an unknown id: a typo should be loud, not a silently wrong stage. */
export function getStage (id: string): StageData {
    const stage = STAGES[id];

    if (!stage) {
        throw new Error(`Unknown stage "${id}". Known stages: ${Object.keys(STAGES).join(', ')}`);
    }

    return stage;
}

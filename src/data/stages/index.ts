import type { StageData } from '../../systems/StageLoader';
import stage1Json from './stage1.json?raw';
import stage2Json from './stage2.json?raw';
import stage3Json from './stage3.json?raw';
import stage4Json from './stage4.json?raw';
import stage5Json from './stage5.json?raw';
import testRoomJson from './test_room.json?raw';
import trainingJson from './training.json?raw';
import tiledTestJson from './tiled_test.json?raw';

/** Where a normal load starts until the title screen exists. */
export const DEFAULT_STAGE_ID = 'test_room';

// JSON.parse returns any; StageLoader owns the shape of stage data.
const parse = (json: string): StageData => JSON.parse(json) as StageData;

const ALL_STAGES: StageData[] = [
    parse(testRoomJson),
    parse(trainingJson),
    parse(stage1Json),
    parse(stage2Json),
    parse(stage3Json),
    parse(stage4Json),
    parse(stage5Json),
    // Debug-only test of the Tiled loader with code-drawn tiles (Task 2.8).
    parse(tiledTestJson)
];

/**
 * Every stage the game can load. The keys come from the id inside each file, so
 * a stage is added by dropping a file here and adding one line. The play order
 * of a run is in GameState.
 */
export const STAGES: Record<string, StageData> = Object.fromEntries(
    ALL_STAGES.map((stage) => [stage.id, stage])
);

/** Throws on an unknown id: a typo should be loud, not a silently wrong stage. */
export function getStage (id: string): StageData {
    const stage = STAGES[id];

    if (!stage) {
        throw new Error(`Unknown stage "${id}". Known stages: ${Object.keys(STAGES).join(', ')}`);
    }

    return stage;
}

/**
 * What the run remembers between stages: the order of the stages, which one is
 * being played, and which star points are lit. Plain data with no Phaser
 * objects, so it survives every scene start and stop. `reset()` clears it for
 * a new game; a stage retry after death does not reset it.
 *
 * Points are stored as stage ids; the kingdom map turns them into vertices.
 */
class GameStateStore {
    /** The stages of a run, in play order. The vertex of each is in kingdomMap. */
    readonly stageOrder: readonly string[] = ['stage1', 'stage2', 'stage3', 'stage4', 'stage5'];
    /** Stage ids whose point has been activated, in the order it happened. */
    activatedPoints: string[] = [];
    /** Index in `stageOrder` of the stage being played (0 = stage 1). */
    currentStageIndex = 0;
    /** Coins collected in this run (phase 5). A retry keeps them, like the points. */
    coins = 0;

    /** Start on the title goes here first: the training ground (phase 6). */
    readonly trainingStageId = 'training';

    /** The stage a new game starts on. */
    get firstStageId (): string {
        return this.stageOrder[0];
    }

    /**
     * Called when a stage starts. A stage outside the run (a test room) leaves
     * the index alone.
     */
    enterStage (stageId: string): void {
        const index = this.stageOrder.indexOf(stageId);

        if (index >= 0) {
            this.currentStageIndex = index;
        }
    }

    /** Records a stage's point once; replaying a stage does not count twice. */
    recordPoint (stageId: string): void {
        if (!this.activatedPoints.includes(stageId)) {
            this.activatedPoints.push(stageId);
        }
    }

    /**
     * The stage after this one, or null after the last stage (the ending
     * follows). A stage outside the run repeats itself.
     */
    nextStageAfter (stageId: string): string | null {
        const index = this.stageOrder.indexOf(stageId);

        if (index < 0) {
            return stageId;
        }

        return this.stageOrder[index + 1] ?? null;
    }

    reset (): void {
        this.activatedPoints = [];
        this.currentStageIndex = 0;
        this.coins = 0;
    }
}

export const GameState = new GameStateStore();

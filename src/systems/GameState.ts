/**
 * What the run remembers between stages: which star points are lit and how far
 * the king has come. Plain data with no Phaser objects, so it survives every
 * scene start and stop. `reset()` clears it for a new game.
 *
 * Points are stored as stage ids; the kingdom map turns them into vertices.
 */
class GameStateStore {
    /** Stage ids whose point has been activated, in the order it happened. */
    activatedPoints: string[] = [];
    /** Index of the stage being played in the run (0 = stage 1). */
    currentStageIndex = 0;

    /** Records a stage's point once; replaying a stage does not count twice. */
    recordPoint (stageId: string): void {
        if (!this.activatedPoints.includes(stageId)) {
            this.activatedPoints.push(stageId);
        }

        this.currentStageIndex = this.activatedPoints.length;
    }

    reset (): void {
        this.activatedPoints = [];
        this.currentStageIndex = 0;
    }
}

export const GameState = new GameStateStore();

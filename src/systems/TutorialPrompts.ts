import Phaser from 'phaser';
import { TUTORIAL_PROMPT_MS, TUTORIAL_START_DELAY_MS } from '../config';
import type { StagePrompt } from './StageLoader';

/** The trigger name for "as soon as the stage begins". */
const ON_START = 'start';

/**
 * On-screen tutorial lines from the stage data (`prompts`, stage 1): each one
 * waits for a stage event (or the start), then asks the UI to show its text
 * key for a while with `hud-message`. Every prompt shows once per stage load.
 */
export class TutorialPrompts {
    constructor (scene: Phaser.Scene, prompts: StagePrompt[]) {
        const handlers: Array<[string, () => void]> = [];

        for (const prompt of prompts) {
            const show = (): void => {
                scene.time.delayedCall(prompt.delayMs ?? 0, () => {
                    scene.events.emit('hud-message', prompt.text, prompt.durationMs ?? TUTORIAL_PROMPT_MS);
                });
            };

            if (prompt.on === ON_START) {
                // The UI scene starts after the Stage, so wait a moment for it.
                scene.time.delayedCall(TUTORIAL_START_DELAY_MS, show);
                continue;
            }

            handlers.push([prompt.on, show]);
            scene.events.once(prompt.on, show);
        }

        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            handlers.forEach(([event, handler]) => scene.events.off(event, handler));
        });
    }
}

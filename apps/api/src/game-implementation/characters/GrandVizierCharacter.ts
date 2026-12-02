import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Character } from "@api/game-base/gameObjects/Character";

/**
 * Character representing the Grand Vizier in the throne room assembly.
 */
export class GrandVizierCharacter extends Character {
    /** Alias of the Grand Vizier character. */
    public static readonly Alias: string = "grand-vizier";

    public constructor() {
        super(GrandVizierCharacter.Alias);
    }

    public name(): string {
        return "Grand Vizier";
    }

    public talk(): ActionResult | undefined {
        return new TextActionResult([
            "The Grand Vizier folds his hands and watches you carefully.",
            "\"I trust your judgment will be based on evidence, not fear.\"",
        ]);
    }
}

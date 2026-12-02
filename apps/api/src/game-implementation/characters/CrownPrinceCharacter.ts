import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Character } from "@api/game-base/gameObjects/Character";

/**
 * Character representing the Crown Prince in the throne room assembly.
 */
export class CrownPrinceCharacter extends Character {
    /** Alias of the Crown Prince character. */
    public static readonly Alias: string = "crown-prince";

    public constructor() {
        super(CrownPrinceCharacter.Alias);
    }

    public name(): string {
        return "Crown Prince";
    }

    public talk(): ActionResult | undefined {
        return new TextActionResult([
            "The Crown Prince keeps his gaze fixed on the throne.",
            "\"I will speak after judgment is passed,\" he says quietly.",
        ]);
    }
}

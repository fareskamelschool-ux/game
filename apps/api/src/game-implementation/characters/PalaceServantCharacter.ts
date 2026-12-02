import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Character } from "@api/game-base/gameObjects/Character";

/**
 * Character representing a palace servant as a silent witness in the throne room.
 */
export class PalaceServantCharacter extends Character {
    /** Alias of the palace servant character. */
    public static readonly Alias: string = "palace-servant";

    public constructor() {
        super(PalaceServantCharacter.Alias);
    }

    public name(): string {
        return "Palace Servant";
    }

    public talk(): ActionResult | undefined {
        return new TextActionResult([
            "The palace servant lowers their eyes and remains tense.",
            "\"I witnessed enough to fear this moment,\" they whisper.",
        ]);
    }
}

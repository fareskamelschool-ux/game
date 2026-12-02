import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Room } from "../../game-base/gameObjects/Room";

/**
 * Side room used as an antechamber.
 */
export class AntechamberRoom extends Room {
    /** Alias of the antechamber room. */
    public static readonly Alias: string = "antechamber";

    public constructor() {
        super(AntechamberRoom.Alias);
    }

    public name(): string {
        return "Antechamber";
    }

    public images(): string[] {
        return ["startup"];
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "You stand in a quiet antechamber between the main halls.",
        ]);
    }
}

import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Examine } from "../../game-base/actions/ExamineAction";
import { Item } from "../../game-base/gameObjects/Item";

export class CupItem extends Item implements Examine {
    public static readonly Alias: string = "cup";

    public constructor() {
        super(CupItem.Alias);
    }

    public name(): string {
        return "Cup";
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult(["The cup is empty."]);
    }
}

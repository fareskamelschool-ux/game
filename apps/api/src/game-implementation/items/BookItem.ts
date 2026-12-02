import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Generic book item used during investigation.
 */
export class Bookitem extends Item implements Examine {
    /** Alias of the book item. */
    public static readonly Alias: string = "book";

    public constructor() {
        super(Bookitem.Alias);
    }

    public name(): SyncOrAsync<string> {
        return "Book";
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult(["Here is the book."]);
    }
}

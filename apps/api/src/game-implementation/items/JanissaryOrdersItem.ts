import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Military orders that link Janissary command movements to the investigation timeline.
 */
export class JanissaryOrdersItem extends Item implements Examine {
    /** Alias of this item. */
    public static readonly Alias: string = "janissary-orders";

    /**
     * Creates a new instance of the Janissary orders item.
     */
    public constructor() {
        super(JanissaryOrdersItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Janissary orders";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "The orders describe patrol shifts and sealed command routes around the Sultan's final night.",
            "Several signatures were added in haste, suggesting pressure inside the chain of command.",
        ]);
    }
}

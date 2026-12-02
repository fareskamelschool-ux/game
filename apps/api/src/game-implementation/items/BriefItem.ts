import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Sealed letter from the Mubasir study.
 */
export class BriefItem extends Item implements Examine {
    /** Alias of this item. */
    public static readonly Alias: string = "brief";

    /**
     * Create a new brief item instance.
     */
    public constructor() {
        super(BriefItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Brief";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "<inhoudbrief-component></inhoudbrief-component>",
        ]);
    }
}

import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Poison residue evidence recovered from the physician's cup analysis.
 */
export class PoisonEvidenceItem extends Item implements Examine {
    /** Alias of this item. */
    public static readonly Alias: string = "poison-evidence";

    /**
     * Create a new poison evidence item instance.
     */
    public constructor() {
        super(PoisonEvidenceItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Poison evidence";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "<poisensultan-component></poisensultan-component>",
        ]);
    }
}

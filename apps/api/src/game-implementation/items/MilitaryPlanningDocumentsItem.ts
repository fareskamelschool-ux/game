import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Military planning documents found in the Kadi chamber.
 */
export class MilitaryPlanningDocumentsItem extends Item implements Examine {
    /** Alias of the military planning documents item. */
    public static readonly Alias: string = "military-planning-documents";

    /**
     * Creates a new instance of the military planning documents item.
     */
    public constructor() {
        super(MilitaryPlanningDocumentsItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Militaire planning documenten";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "The military planning documents contain no direct mention of a coup.",
            "Still, the movement schedules around the Sultan's final night are suspiciously precise.",
        ]);
    }
}

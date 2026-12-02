import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Personal diary item containing intimate notes from the Sultan.
 */
export class PersonalDiaryItem extends Item implements Examine {
    /** Alias of the personal diary item. */
    public static readonly Alias: string = "personal-diary";

    public constructor() {
        super(PersonalDiaryItem.Alias);
    }

    public name(): SyncOrAsync<string> {
        return "Personal Diary";
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "Handwritten notes from the Sultan. Emotional and personal.",
            "He writes about worries, distrust toward certain court members, and tension with the army.",
            "The tone is warm and human, clearly different from the formal testament.",
        ]);
    }
}

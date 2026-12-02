import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Examine } from "../../game-base/actions/ExamineAction";
import { Item } from "../../game-base/gameObjects/Item";

/**
 * Janissary military insignia discovered in the Valide Sultan chambers.
 */
export class MilitaryInsigniaItem extends Item implements Examine {
    public static readonly Alias: string = "military-insignia";

    public constructor() {
        super(MilitaryInsigniaItem.Alias);
    }

    public name(): string {
        return "Military Insignia";
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "A golden Janissary emblem, specifically of general rank. This should not be here.",
            "Valide Sultan: This emblem... the Janissary General was here. But why?",
            "My son was at odds with him.",
        ]);
    }
}

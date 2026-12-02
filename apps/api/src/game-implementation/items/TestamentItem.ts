import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Examine } from "../../game-base/actions/ExamineAction";
import { Item } from "../../game-base/gameObjects/Item";

export class TestamentItem extends Item implements Examine {
    public static readonly Alias: string = "testament";

    public constructor() {
        super(TestamentItem.Alias);
    }

    public name(): string {
        return "Testament";
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "In the Name of the Most High, Keeper of Justice and Order.",
            "I, Sultan and Ruler over this Realm, declare in full consciousness the following:",
            "If my life ends by natural will, my son, the Crown Prince, shall succeed me according to tradition and law.",
            "However...",
            "If my death is the result of betrayal, poisoning, or conspiracy within these walls, the throne shall not be transferred immediately.",
            "",
            "Until the truth has been established:",
            "- The Grand Vizier shall temporarily assume governance.",
            "- The Janissary General shall maintain order in the palace.",
            "- No coronation shall take place without confirmation of justice.",
            "",
            "Furthermore, I declare:",
            "If it is revealed that anyone within my court has sought advantage in my death, that person shall lose all titles, possessions, and rights - regardless of blood relation or rank.",
            "Let truth weigh heavier than power.",
            "Let justice be stronger than ambition.",
            "Written and sealed under my name.",
            "Seal of the Sultan.",
            "",
            "Yet the tone feels strange and forced, as if this was not written by the Sultan himself.",
            "This will does not feel authentic.",
        ]);
    }
}

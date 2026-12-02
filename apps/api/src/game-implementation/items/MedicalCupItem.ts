import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Examine } from "../../game-base/actions/ExamineAction";
import { Item } from "../../game-base/gameObjects/Item";
import { grantCode, MedicalCupPossibleEvidenceCode } from "../services/PalaceMapService";

export class MedicalCupItem extends Item implements Examine {
    public static readonly Alias: string = "medical-cup";

    public constructor() {
        super(MedicalCupItem.Alias);
    }

    public name(): string {
        return "Medicinale beker";
    }

    public examine(): ActionResult | undefined {
        grantCode(MedicalCupPossibleEvidenceCode);

        return new TextActionResult([
            "You examine the medicinal cup carefully.",
            "A bitter, unnatural smell lingers along the rim of the cup.",
            "The liquid residue appears unusual for a normal healing drink.",
            "Possible evidence: this cup may be poisoned and should be further analyzed.",
            "Hint: have this examined by the Court Physician.",
        ]);
    }
}

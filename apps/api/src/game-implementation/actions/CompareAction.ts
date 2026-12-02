import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { gameService } from "../../global";
import { PersonalDiaryItem } from "../items/PersonalDiaryItem";
import { TestamentItem } from "../items/TestamentItem";
import { TestamentCollectedCode } from "../services/PalaceMapService";
import { PlayerSession } from "../types";

/**
 * Action to compare discovered evidence.
 */
export class CompareAction extends Action {
    public static readonly Alias: string = "compare";

    public constructor() {
        super(CompareAction.Alias, true);
    }

    public name(): string {
        return "Compare";
    }

    public execute(_alias: string, gameObjects: GameObject[]): ActionResult | undefined {
        if (gameObjects.length === 0) {
            return new TextActionResult([
                "Choose an item to compare first.",
            ]);
        }

        const target: GameObject = gameObjects[0];

        if (target.alias !== PersonalDiaryItem.Alias) {
            return new TextActionResult([
                "You cannot compare this item with the testament right now.",
            ]);
        }

        const session: PlayerSession = gameService.getPlayerSession();
        const hasTestament: boolean = session.inventory.includes(TestamentItem.Alias) || session.codes.includes(TestamentCollectedCode);

        if (!hasTestament) {
            return new TextActionResult([
                "You need the testament first before making a comparison.",
            ]);
        }

        return new TextActionResult([
            "You compare the personal diary with the testament.",
            "The handwriting and tone are completely different.",
            "Conclusion: the testament is definitively forged.",
        ]);
    }
}

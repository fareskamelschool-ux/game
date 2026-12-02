import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TalkActionResult } from "@api/game-base/actionResults/TalkActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { TalkChoice } from "@api/game-base/actions/TalkAction";
import { Character } from "@api/game-base/gameObjects/Character";
import { gameService } from "@api/global";
import { ShowEvidenceAction } from "../actions/ShowEvidenceAction";
import { TestamentItem } from "../items/TestamentItem";
import { TestamentCollectedCode } from "../services/PalaceMapService";
import { PlayerSession } from "../types";

/**
 * Court character representing the Valide Sultan.
 */
export class ValideSultanCharacter extends Character {
    /** Alias used to reference the Valide Sultan character. */
    public static readonly Alias: string = "valide-sultan";

    public constructor() {
        super(ValideSultanCharacter.Alias);
    }

    public name(): string {
        return "Valide Sultan";
    }

    public talk(choiceId?: number): ActionResult | undefined {
        switch (choiceId) {
            case 1:
                return new ShowEvidenceAction().execute(ShowEvidenceAction.Alias, [this]);
            case 2:
                return new TextActionResult([
                    "Valide Sultan: There were enemies within the palace.",
                    "The Janissary General, in particular, often stood against my son.",
                ]);
            case 3:
                return new TextActionResult([
                    "Valide Sultan: His health seemed fragile, but his mind was sharp.",
                    "In his personal notes, he sounded worried and human, never cold.",
                ]);

            default: {
                const session: PlayerSession = gameService.getPlayerSession();
                const hasTestament: boolean = session.inventory.includes(TestamentItem.Alias) || session.codes.includes(TestamentCollectedCode);
                const choices: TalkChoice[] = [];

                if (hasTestament) {
                    choices.push(new TalkChoice(1, "I want to show you his testament."));
                }

                choices.push(new TalkChoice(2, "Did your son have enemies inside the palace?"));
                choices.push(new TalkChoice(3, "How was his health lately?"));

                return new TalkActionResult(
                    this,
                    [
                        "Valide Sultan: Mubasir... my son... is he truly gone from us?",
                    ],
                    choices
                );
            }
        }
    }
}

import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { gameService } from "../../global";
import { ValideSultanCharacter } from "../characters/ValideSultanCharacter";
import { TestamentItem } from "../items/TestamentItem";
import { TestamentCollectedCode } from "../services/PalaceMapService";
import { PlayerSession } from "../types";

/**
 * Action that allows the player to present collected evidence to a character.
 */
export class ShowEvidenceAction extends Action {
    /** Alias of this action. */
    public static readonly Alias: string = "show-evidence";

    /**
     * Creates a new show-evidence action instance.
     */
    public constructor() {
        super(ShowEvidenceAction.Alias, true);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Show Evidence";
    }

    /**
     * Execute the action on the selected game object.
     *
     * @param _alias Ignored.
     * @param gameObjects Selected game objects.
     *
     * @returns Action result text.
     */
    public execute(_alias: string, gameObjects: GameObject[]): ActionResult | undefined {
        if (gameObjects.length === 0) {
            return new TextActionResult([
                "Choose someone to present evidence to.",
            ]);
        }

        const target: GameObject = gameObjects[0];

        if (target.alias !== ValideSultanCharacter.Alias) {
            return new TextActionResult([
                "This person has no response to that evidence.",
            ]);
        }

        const session: PlayerSession = gameService.getPlayerSession();
        const hasTestament: boolean = session.inventory.includes(TestamentItem.Alias) || session.codes.includes(TestamentCollectedCode);

        if (!hasTestament) {
            return new TextActionResult([
                "You cannot present the testament because you do not have it.",
            ]);
        }

        return new TextActionResult([
            "Valide Sultan studies the testament carefully.",
            "Valide Sultan: This... this is not my son's voice.",
            "He never wrote in such a cold and distant tone. This document is false.",
        ]);
    }
}

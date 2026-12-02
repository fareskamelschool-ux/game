import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { gameService } from "../../global";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";
import { PlayerSession } from "../types";

/**
 * Action that lets the player accuse a character in the throne room.
 */
export class AccuseAction extends Action {
    /** Alias of this action. */
    public static readonly Alias: string = "accuse";

    public constructor() {
        super(AccuseAction.Alias, true);
    }

    public name(): string {
        return "Accuse";
    }

    public execute(_alias: string, gameObjects: GameObject[]): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();

        if (!session.inventory.includes(KadiEfendiRingItem.Alias)) {
            return new TextActionResult([
                "You need Kadi Efendi's ring before you can make an official accusation.",
            ]);
        }

        if (session.accuseAttemptsRemaining <= 0) {
            gameService.resetPlayerSession();

            return new TextActionResult([
                "Game over. You must start again because you made too many wrong accusations.",
            ]);
        }

        if (gameObjects.length === 0) {
            return new TextActionResult([
                "Choose someone to accuse.",
            ]);
        }

        const target: GameObject = gameObjects[0];
        const rawName: unknown = typeof target.name === "function" ? target.name() : undefined;
        const targetName: string = typeof rawName === "string" ? rawName : target.alias;
        const attemptsLeft: number = Math.max(0, session.accuseAttemptsRemaining - 1);

        session.accuseAttemptsRemaining = attemptsLeft;

        if (attemptsLeft === 0) {
            gameService.resetPlayerSession();

            return new TextActionResult([
                "Game over. You must start again because you made too many wrong accusations.",
            ]);
        }

        return new TextActionResult([
            `You accuse ${targetName}.`,
            attemptsLeft > 0
                ? `You have ${attemptsLeft} accusation${attemptsLeft === 1 ? "" : "s"} remaining.`
                : "You have no accusations left.",
        ]);
    }
}

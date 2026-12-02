import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Action } from "@api/game-base/actions/Action";
import { GameObject } from "@api/game-base/gameObjects/GameObject";
import { gameService } from "@api/global";
import { PlayerSession } from "../types";

/**
 * Toggle the Mubasir room lamp on/off.
 */
export class TurnLampOnAction extends Action {
    /** Alias of this action. */
    public static readonly Alias: string = "inspect-lamp";

    /** Legacy aliases still accepted for compatibility. */
    public static readonly LegacyAliases: Set<string> = new Set(["turn lamp on", "turn lamp onoff"]);

    /** Sentinel timestamp used to keep the lamp permanently on. */
    private static readonly LampAlwaysOnUntil: number = Number.MAX_SAFE_INTEGER;

    /**
     * Create a new lamp toggle action.
     */
    public constructor() {
        super(TurnLampOnAction.Alias, false);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Lamp";
    }

    /**
     * @inheritdoc
     */
    public execute(alias: string, _gameObjects: GameObject[]): ActionResult | undefined {
        if (alias !== TurnLampOnAction.Alias && !TurnLampOnAction.LegacyAliases.has(alias)) {
            return undefined;
        }

        const session: PlayerSession = gameService.getPlayerSession();

        if (session.currentRoom !== "MubasirRoom") {
            return undefined;
        }

        if (!session.mubasirRoomExamined) {
            return new TextActionResult([
                "First examine the room using Examine.",
            ]);
        }

        const isLampOn: boolean = session.mubasirLampOnUntil > Date.now();

        if (isLampOn) {
            session.mubasirLampOnUntil = 0;

            return new TextActionResult([
                "The lamp turns off",
            ]);
        }

        session.mubasirLampOnUntil = TurnLampOnAction.LampAlwaysOnUntil;

        return new TextActionResult([
            "The lamp turns on.",
        ]);
    }
}

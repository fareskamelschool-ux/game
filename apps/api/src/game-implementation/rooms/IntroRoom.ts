import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { executePalaceMapAction, getPalaceMapActions } from "../services/PalaceMapService";
import { PlayerSession } from "../types";
import { MubasirRoom } from "./MubasirRoom";

/**
 * Introductory room that shows the opening cinematic text sequence.
 */
export class IntroRoom extends Room implements Simple {
    /** Alias of the intro room. */
    public static readonly Alias: string = "intro";

    public constructor() {
        super(IntroRoom.Alias);
    }

    public name(): string {
        return "Introduction";
    }

    public images(): string[] {
        return [];
    }

    public actions(): Action[] {
        const mapActions: Action[] = getPalaceMapActions(IntroRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new SimpleAction("back-start", "Back"),
            new SimpleAction("continue", "Continue"),
            ...mapActions,
        ];
    }

    public examine(): ActionResult | undefined {
        // Video + typewriter zitten nu in een aparte webcomponent.
        return new TextActionResult([
            "<intro-video></intro-video>",
        ]);
    }

    public simple(alias: string): ActionResult | undefined {
        const mapResult: ActionResult | undefined = executePalaceMapAction(alias);

        if (mapResult) {
            return mapResult;
        }

        // Legacy aliases kept for backward compatibility.
        if (alias === "back-start") {
            gameService.getPlayerSession().currentRoom = "startup";

            return undefined;
        }

        if (alias === "continue") {
            const session: PlayerSession = gameService.getPlayerSession();
            session.currentRoom = MubasirRoom.Alias;
            session.mubasirIntroRead = false;
            session.mubasirRoomExamined = false;
            session.mubasirBriefRead = false;
            session.mubasirLampOnUntil = 0;
            session.kadiRingRevealed = false;

            return undefined;
        }

        return undefined;
    }
}

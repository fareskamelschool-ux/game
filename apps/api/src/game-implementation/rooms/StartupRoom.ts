import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { executePalaceMapAction, getPalaceMapActions } from "../services/PalaceMapService";
import { PlayerSession } from "../types";
import { IntroRoom } from "./IntroRoom";
import { MubasirRoom } from "./MubasirRoom";

/**
 * Implemention of the startup room
 *
 * @remarks Used as the first room for new player sessions.
 */
export class StartupRoom extends Room implements Simple {
    /** Alias of this room */
    public static readonly Alias: string = "startup";

    /**
     * Create a new instance of this room
     */
    public constructor() {
        super(StartupRoom.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Chawa game studio's  presents";
    }

    /**
     * @inheritdoc
     */
    public images(): string[] {
        return ["startup"];
    }

    /**
     * @inheritdoc
     */
    public actions(): Action[] {
        const mapActions: Action[] = getPalaceMapActions(StartupRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new SimpleAction("start-game", "Start Game"),
            ...mapActions,
        ];
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([""]);
    }

    /**
     * @inheritdoc
     */
    public simple(alias: string): ActionResult | undefined {
        const mapResult: ActionResult | undefined = executePalaceMapAction(alias);

        if (mapResult) {
            return mapResult;
        }

        if (alias === "start-game") {
            gameService.resetPlayerSession();
            gameService.getPlayerSession().currentRoom = IntroRoom.Alias;

            return new IntroRoom().examine();
        }

        // Legacy alias kept for backward compatibility.
        if (alias === "Mubasirroom") {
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

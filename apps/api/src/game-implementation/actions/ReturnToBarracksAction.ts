import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { JanissaryBarracksRoom } from "../rooms/JanissaryBarracksRoom";

/**
 * Action that sends the player back to the Janissary Barracks.
 */
export class ReturnToBarracksAction extends Action {
    /** Alias of this action. */
    public static readonly Alias: string = "return-barracks";

    public constructor() {
        super(ReturnToBarracksAction.Alias, false);
    }

    public name(): string {
        return "Return to Janissary Barracks";
    }

    public execute(_alias: string, _gameObjects: GameObject[]): ActionResult | undefined {
        gameService.getPlayerSession().currentRoom = JanissaryBarracksRoom.Alias;

        const room: Room | undefined = gameService.getGameObjectByAlias(JanissaryBarracksRoom.Alias) as Room | undefined;

        return room?.examine();
    }
}

import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { executePalaceMapAction } from "../services/PalaceMapService";

/**
 * Action class used for all palace map commands.
 */
export class PalaceMapAction extends Action {
    /** Base alias used to route map actions through the action registry. */
    public static readonly Alias: string = "palace-map";

    /** Display name shown in the action list. */
    private readonly _name: string;

    /**
     * Create a new map action instance.
     *
     * @param alias Full action alias.
     * @param name Action name shown to the player.
     */
    public constructor(alias: string = PalaceMapAction.Alias, name: string = "Palace map") {
        super(alias, false);
        this._name = name;
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return this._name;
    }

    /**
     * @inheritdoc
     */
    public execute(alias: string, _gameObjects: GameObject[]): ActionResult | undefined {
        return executePalaceMapAction(alias);
    }
}

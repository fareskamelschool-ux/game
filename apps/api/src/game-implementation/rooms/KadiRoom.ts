import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { TalkAction } from "../../game-base/actions/TalkAction";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { KadiEfendiCharacter } from "../characters/KadiEfendiCharacter";
import { isTakeableItemAlias, TakeItemAction } from "../actions/TakeItemAction";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import {
    executePalaceMapAction,
    getPalaceMapActions,
    grantInventoryItem,
    JanissaryOrdersItemAlias
} from "../services/PalaceMapService";
import { PlayerSession } from "../types";
import { JanissaryBarracksRoom } from "./JanissaryBarracksRoom";
import { MubasirRoom } from "./MubasirRoom";
import { SultanRoom } from "./SultanRoom";
import { ValideRoom } from "./ValideRoom";

/**
 * Judicial room where the player experiences a formal court atmosphere.
 */
export class KadiRoom extends Room implements Simple {
    /** Alias of this room. */
    public static readonly Alias: string = "KadiRoom";

    /**
     * Creates a new instance of the Kadi room.
     */
    public constructor() {
        super(KadiRoom.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Kadi Efendi";
    }

    /**
     * @inheritdoc
     */
    public images(): string[] {
        return ["RoomKadi"];
    }

    /**
     * @inheritdoc
     */
    public actions(): Action[] {
        const mapActions: Action[] = getPalaceMapActions(KadiRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));
        const hasTakeableItemInRoom: boolean = this.objects().some(object => isTakeableItemAlias(object.alias));

        return [
            new SimpleAction("inspect-court", "Inspect court"),
            new TalkAction(),
            ...(hasTakeableItemInRoom ? [new TakeItemAction()] : []),
            ...mapActions,
        ];
    }

    /**
     * @inheritdoc
     */
    public objects(): GameObject[] {
        const objects: GameObject[] = [
            new KadiEfendiCharacter(),
        ];
        const session: PlayerSession = gameService.getPlayerSession();
        const shouldShowRing: boolean = session.kadiRingRevealed && !session.inventory.includes(KadiEfendiRingItem.Alias);

        if (shouldShowRing) {
            objects.push(new KadiEfendiRingItem());
        }

        return objects;
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();
        const ringHint: string = session.kadiRingRevealed
            ? "A revealed ring lies near the desk. You can now take it."
            : "If you carry a lamp, use it from inventory to search this room for hidden evidence.";

        return new TextActionResult([
            "You enter KadiRoom, a solemn legal chamber with shelves full of law books and official records.",
            "The room feels authoritative and disciplined, with a clear judicial atmosphere.",
            ringHint,
        ]);
    }

    /**
     * @inheritdoc
     */
    public simple(alias: string): ActionResult | undefined {
        const mapResult: ActionResult | undefined = executePalaceMapAction(alias);

        if (mapResult) {
            return mapResult;
        }

        if (alias === "inspect-court") {
            grantInventoryItem(JanissaryOrdersItemAlias);

            return new TextActionResult([
                "You study the legal documents and the right-book setting reinforces the authority of this place.",
                "You found item: Janissary orders.",
            ]);
        }

        // Legacy aliases kept for backward compatibility.
        if (alias === "back-mubasir") {
            gameService.getPlayerSession().currentRoom = MubasirRoom.Alias;

            return new MubasirRoom().examine();
        }

        if (alias === "to-sultan") {
            gameService.getPlayerSession().currentRoom = SultanRoom.Alias;

            return new SultanRoom().examine();
        }

        if (alias === "to-valide-sultan") {
            gameService.getPlayerSession().currentRoom = ValideRoom.Alias;

            return new ValideRoom().examine();
        }

        if (alias === "go-janissary-barracks") {
            gameService.getPlayerSession().currentRoom = JanissaryBarracksRoom.Alias;

            return new JanissaryBarracksRoom().examine();
        }

        return undefined;
    }
}

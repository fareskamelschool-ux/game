import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";
import { gameService } from "@api/global";
import { KadiEfendiRingItem } from "./KadiEfendiRingItem";
import { PlayerSession } from "../types";

const KadiRoomAlias: string = "KadiRoom";

/**
 * Portable oil lamp from the Mubasir study.
 */
export class LampItem extends Item implements Examine {
    /** Alias of this item. */
    public static readonly Alias: string = "lamp";

    /**
     * Create a new lamp item instance.
     */
    public constructor() {
        super(LampItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Lamp";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();

        if (session.currentRoom !== KadiRoomAlias) {
            return new TextActionResult([
                "An old oil lamp with soot marks around the glass.",
                "It is portable and useful for searching dark corners.",
            ]);
        }

        if (!session.inventory.includes(LampItem.Alias)) {
            return new TextActionResult([
                "You need to carry the lamp in your inventory before you can use it here.",
            ]);
        }

        if (session.kadiRingRevealed || session.inventory.includes(KadiEfendiRingItem.Alias)) {
            return new TextActionResult([
                "You raise the lamp again and scan the room, but nothing new appears.",
            ]);
        }

        session.kadiRingRevealed = true;

        return new TextActionResult([
            "You use the lamp to inspect the shadowed edge of Kadi Efendi's chamber.",
            "A hidden metallic glint appears behind the desk: Kadi Efendi's Ring is now visible.",
            "<img src=\"/assets/img/rooms/kadi-efendi-ring.png\" alt=\"Kadi Efendi's Ring\" style=\"max-width: 240px; width: 100%; height: auto;\" />",
            "Select the ring object and use Take item to add it to your evidence.",
        ]);
    }
}

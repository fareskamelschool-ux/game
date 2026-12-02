import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Examine } from "@api/game-base/actions/ExamineAction";
import { Item } from "@api/game-base/gameObjects/Item";

/**
 * Hidden evidence ring connected to Kadi Efendi.
 */
export class KadiEfendiRingItem extends Item implements Examine {
    /** Alias of this item. */
    public static readonly Alias: string = "kadi-efendi-ring";

    /**
     * Create a new ring item instance.
     */
    public constructor() {
        super(KadiEfendiRingItem.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): SyncOrAsync<string> {
        return "Kadi Efendi's Ring";
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "A heavy gold signet ring engraved with the Kadi Efendi seal.",
            "Hidden dust marks suggest it was concealed in haste.",
            "<img src=\"/assets/img/rooms/kadi-efendi-ring.png\" alt=\"Kadi Efendi's Ring\" style=\"max-width: 280px; width: 100%; height: auto;\" />",
        ]);
    }
}

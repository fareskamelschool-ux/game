import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { Bookitem } from "../items/BookItem";
import { BriefItem } from "../items/BriefItem";
import { JanissaryOrdersItem } from "../items/JanissaryOrdersItem";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";
import { LampItem } from "../items/LampItem";
import { MilitaryPlanningDocumentsItem } from "../items/MilitaryPlanningDocumentsItem";
import { MedicalCupItem } from "../items/MedicalCupItem";
import { TestamentItem } from "../items/TestamentItem";
import { grantCode, grantEvidenceItem, grantInventoryItem, TestamentCollectedCode } from "../services/PalaceMapService";
import { PlayerSession } from "../types";

const takeableItemAliases: Set<string> = new Set([
    Bookitem.Alias,
    BriefItem.Alias,
    JanissaryOrdersItem.Alias,
    KadiEfendiRingItem.Alias,
    LampItem.Alias,
    MilitaryPlanningDocumentsItem.Alias,
    MedicalCupItem.Alias,
    TestamentItem.Alias,
]);
const evidenceItemAliases: Set<string> = new Set([
    KadiEfendiRingItem.Alias,
]);
/** Warning lines shown and logged when the ring is picked up. */
const ringWarningLines: string[] = [
    "Ring added to your inventory.",
    "Warning: this ring is only circumstantial evidence.",
    "A false accusation can trigger severe legal consequences for you and innocent court members.",
    "Verify testimonies and documents before naming a suspect.",
];

/**
 * Check whether an alias is takeable through the Take item action.
 *
 * @param alias Alias to check.
 *
 * @returns True when the alias belongs to a takeable item.
 */
export function isTakeableItemAlias(alias: string): boolean {
    return takeableItemAliases.has(alias);
}

/**
 * Action that allows the player to pick up an item from the current room.
 */
export class TakeItemAction extends Action {
    /** Alias of this action. */
    public static readonly Alias: string = "take-item";

    /**
     * Creates a new take action instance.
     */
    public constructor() {
        super(TakeItemAction.Alias, true);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Take item";
    }

    /**
     * Pick up a selected item from the current room.
     *
     * @param _alias Ignored.
     * @param gameObjects Selected game objects, first one is used as pickup target.
     *
     * @returns Action result text.
     */
    public execute(_alias: string, gameObjects: GameObject[]): ActionResult | undefined {
        if (gameObjects.length === 0) {
            return new TextActionResult([
                "You can only pick up items.",
            ]);
        }

        const target: GameObject = gameObjects[0];

        if (!isTakeableItemAlias(target.alias)) {
            return new TextActionResult([
                "You can only pick up items.",
            ]);
        }

        if (gameService.getPlayerSession().inventory.includes(target.alias)) {
            return new TextActionResult([
                "You already have this item in your inventory.",
            ]);
        }

        const session: PlayerSession = gameService.getPlayerSession();
        const room: Room | undefined = gameService.getGameObjectByAlias(session.currentRoom) as Room | undefined;

        if (!room) {
            return undefined;
        }

        const roomObjects: SyncOrAsync<GameObject[]> = room.objects();

        if (roomObjects instanceof Promise) {
            return undefined;
        }

        const roomItems: GameObject[] = roomObjects.filter(object => isTakeableItemAlias(object.alias));
        const isItemInRoom: boolean = roomItems.some(item => item.alias === target.alias);

        if (!isItemInRoom) {
            return new TextActionResult([
                "This item is not available in this room.",
            ]);
        }

        grantInventoryItem(target.alias);

        if (target.alias === TestamentItem.Alias) {
            grantCode(TestamentCollectedCode);
        }

        if (evidenceItemAliases.has(target.alias)) {
            grantEvidenceItem(target.alias);
        }

        const successMessage: string = target.alias === KadiEfendiRingItem.Alias
            ? ringWarningLines[0]
            : target.alias === LampItem.Alias
                ? "Lamp added to your inventory."
                : "Item added to your inventory.";

        if (target.alias === KadiEfendiRingItem.Alias) {
            const warningEntry: string = ringWarningLines.slice(1).join(" ");

            if (!session.warningLog.includes(warningEntry)) {
                session.warningLog.push(warningEntry);
            }

            return new TextActionResult(ringWarningLines);
        }

        return new TextActionResult([
            successMessage,
        ]);
    }
}

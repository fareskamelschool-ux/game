import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { ExamineAction } from "../../game-base/actions/ExamineAction";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { TakeItemAction } from "../actions/TakeItemAction";
import { MedicalCupItem } from "../items/MedicalCupItem";
import { TestamentItem } from "../items/TestamentItem";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import {
    executePalaceMapAction,
    getPalaceMapActions
} from "../services/PalaceMapService";

/**
 * The private chambers of the Sultan, now a crime scene.
 */
export class SultanRoom extends Room implements Simple {
    /** Alias of this room. */
    public static readonly Alias: string = "sultan-private";

    /**
     * Create a new instance of the Sultan room.
     */
    public constructor() {
        super(SultanRoom.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Chambers of the Sultan";
    }

    /**
     * @inheritdoc
     */
    public images(): string[] {
        const sessionInventory: string[] = gameService.getPlayerSession().inventory;
        const hasMedicalCupInInventory: boolean = sessionInventory.includes(MedicalCupItem.Alias);
        const hasTestamentInInventory: boolean = sessionInventory.includes(TestamentItem.Alias);

        const images: string[] = ["roomSultan"];

        if (!hasMedicalCupInInventory) {
            images.push("sultan-cup");
        }

        if (!hasTestamentInInventory) {
            images.push("sultan-testament");
        }

        return images;
    }

    /**
     * @inheritdoc
     */
    public actions(): Action[] {
        const mapActions: Action[] = getPalaceMapActions(SultanRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new SimpleAction("inspect-room", "Inspect the room"),
            new ExamineAction(),
            new TakeItemAction(),
            ...mapActions,
        ];
    }

    /**
     * @inheritdoc
     */
    public objects(): GameObject[] {
        const sessionInventory: string[] = gameService.getPlayerSession().inventory;
        const objects: GameObject[] = [];

        if (!sessionInventory.includes(TestamentItem.Alias)) {
            objects.push(new TestamentItem());
        }

        if (!sessionInventory.includes(MedicalCupItem.Alias)) {
            objects.push(new MedicalCupItem());
        }

        return objects;
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "The Sultan’s private chambers are luxurious yet somber.",
            "Everything appears to be in its place, with no signs of struggle.",
            "The bed where the Sultan died stands at the center of the room.",
            "An atmosphere of silence and death hangs heavily in the air.",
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

        if (alias === "inspect-room") {
            return new TextActionResult([
                "You carefully look around the chamber.",
                "A cup sits on the bedside table. The writing desk holds scattered documents.",
                "Something here is not right.",
            ]);
        }

        return undefined;
    }
}

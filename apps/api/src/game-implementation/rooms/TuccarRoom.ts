import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { ExamineAction } from "../../game-base/actions/ExamineAction";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { TalkAction } from "../../game-base/actions/TalkAction";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { TuccarCharacter } from "../characters/TuccarCharacter";
import { executePalaceMapAction, getPalaceMapActions } from "../services/PalaceMapService";

/**
 * Small market post inside the palace where the court merchant trades rare goods.
 */
export class TuccarRoom extends Room implements Simple {
    /** Alias of the Tuccar room. */
    public static readonly Alias: string = "tuccar-room";

    /**
     * Create a new Tuccar room instance.
     */
    public constructor() {
        super(TuccarRoom.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Marktplaats binnenin het Paleis";
    }

    /**
     * @inheritdoc
     */
    public images(): string[] {
        // Temporary placeholder image until dedicated Tuccar-room art is available.
        return ["roomSultan"];
    }

    /**
     * @inheritdoc
     */
    public actions(): Action[] {
        const mapActions: Action[] = getPalaceMapActions(TuccarRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new SimpleAction("inspect-market-stall", "Inspect marktplaats"),
            new ExamineAction(),
            new TalkAction(),
            ...mapActions,
        ];
    }

    /**
     * @inheritdoc
     */
    public objects(): GameObject[] {
        return [
            new TuccarCharacter(),
        ];
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "Je stapt een kleine handelspost binnen, verscholen in een zijgang van het paleis.",
            "Schappen vol kruiden, exotische stoffen en afgesloten flesjes vullen de ruimte van vloer tot plafond.",
            "Tussen de geuren van wierook hangt een scherpere, bittere lucht die niet thuishoort in gewone handel.",
            "Het voelt tegelijk commercieel en geheimzinnig, alsof hier meer wordt verkocht dan legaal is.",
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

        if (alias === "inspect-market-stall") {
            return new TextActionResult([
                "Je bekijkt de koopwaar nauwkeurig: bundels kruiden, dure zijde en ongemarkeerde flacons staan door elkaar.",
                "De handelswaar oogt verfijnd, maar de verborgen voorraad doet vermoeden dat er ook verboden substanties circuleren.",
            ]);
        }

        return undefined;
    }
}

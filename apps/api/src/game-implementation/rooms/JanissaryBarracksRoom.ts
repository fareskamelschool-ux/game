import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TalkActionResult } from "../../game-base/actionResults/TalkActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { Simple, SimpleAction } from "../../game-base/actions/SimpleAction";
import { TalkAction, TalkChoice } from "../../game-base/actions/TalkAction";
import { Character } from "../../game-base/gameObjects/Character";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { executePalaceMapAction, getPalaceMapActions, grantCode, ValideAudienceSealCode } from "../services/PalaceMapService";
import { KadiRoom } from "./KadiRoom";
import { StartupRoom } from "./StartupRoom";
import { MilitaryPlanningDocumentsItem } from "../items/MilitaryPlanningDocumentsItem";
import { PlayerSession } from "../types";
import { isTakeableItemAlias, TakeItemAction } from "../actions/TakeItemAction";

/**
 * Local character used in the Janissary barracks.
 */
export class JanissaryGeneralCharacter extends Character {
    /** Alias of this character. */
    public static readonly Alias: string = "janissary-general";

    /**
     * Create a new janissary general character instance.
     */
    public constructor() {
        super(JanissaryGeneralCharacter.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Janissary General";
    }

    /**
     * @inheritdoc
     */
    public talk(choiceId?: number): ActionResult | undefined {
        if (choiceId === 99) {
            return new TextActionResult([
                "You end the conversation and step back from the command desk.",
            ]);
        }

        if (choiceId === 1) {
            grantCode(ValideAudienceSealCode);

            return new TalkActionResult(this, [
                "You ask: \"Where is your insignia?\"",
                "\"The Sultan summoned me last night,\" the general says.",
                "\"We argued over military strategy and political control, and in that chaos I lost my insignia.\"",
                "You received code: Valide audience seal.",
            ], [
                new TalkChoice(11, "What kind of discussions exactly?"),
                new TalkChoice(12, "Did you threaten him?"),
            ]);
        }

        if (choiceId === 11) {
            return this.createDialogue([
                "You ask: \"What kind of discussions exactly?\"",
                "\"He wanted the guard command reshuffled,\" the general replies.",
                "\"I warned him that weakening loyal officers would expose the palace to internal betrayal.\"",
            ]);
        }

        if (choiceId === 12) {
            return this.createDialogue([
                "You ask: \"Did you threaten him?\"",
                "\"Watch your accusations,\" the general snaps.",
                "\"The army stands behind me. If you accuse me without proof, you will make dangerous enemies.\"",
            ]);
        }

        if (choiceId === 2) {
            return this.createDialogue([
                "You ask: \"How high did the tension between you and the Sultan become?\"",
                "\"It was serious,\" the general replies.",
                "\"He challenged my control over the guard, and I challenged his trust in the court advisors.\"",
            ]);
        }

        if (choiceId === 3) {
            return this.createDialogue([
                "You ask: \"Where were you that night?\"",
                "\"In the west barracks until midnight, then in the strategy room with two captains,\" he says.",
                "\"Check the duty logs if you doubt me.\"",
            ]);
        }

        return this.createDialogue([
            "\"You come at a dangerous hour,\" the Janissary General says.",
            "\"Ask your question, but choose your words carefully.\"",
        ]);
    }

    /**
     * Create dialogue output with the default question choices.
     *
     * @param text Dialogue lines to show before choices.
     *
     * @returns Talk action result.
     */
    private createDialogue(text: string[]): TalkActionResult {
        return new TalkActionResult(this, text, [
            new TalkChoice(1, "Insigne bij Valide Sultan"),
            new TalkChoice(2, "Spanning met de Sultan"),
            new TalkChoice(3, "Waar was u die nacht?"),
        ]);
    }
}

/**
 * Barracks room with a militaristic and threatening atmosphere.
 */
export class JanissaryBarracksRoom extends Room implements Simple {
    /** Alias of this room. */
    public static readonly Alias: string = "janissary-barracks";

    /**
     * Create a new barracks room instance.
     */
    public constructor() {
        super(JanissaryBarracksRoom.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Janissary Barracks";
    }

    /**
     * @inheritdoc
     */
    public images(): string[] {
        return [
            "JanissaryBarracksOverlay",
        ];
    }

    /**
     * @inheritdoc
     */
    public actions(): Action[] {
        const hasTakeableItemInRoom: boolean = this.objects().some(object => isTakeableItemAlias(object.alias));
        const mapActions: Action[] = getPalaceMapActions(JanissaryBarracksRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new SimpleAction("inspect-barracks", "Inspect barracks"),
            new TalkAction(),
            ...(hasTakeableItemInRoom ? [new TakeItemAction()] : []),
            new SimpleAction("go-throne-room", "Go to Throne Room"),
            new SimpleAction("leave-barracks", "Back to KadiRoom"),
            new SimpleAction("back-start", "Back to startpagina"),
            ...mapActions,
        ];
    }

    /**
     * @inheritdoc
     */
    public objects(): GameObject[] {
        const session: PlayerSession = gameService.getPlayerSession();
        const objects: GameObject[] = [new JanissaryGeneralCharacter()];

        if (!session.inventory.includes(MilitaryPlanningDocumentsItem.Alias)) {
            objects.push(new MilitaryPlanningDocumentsItem());
        }

        return objects;
    }

    /**
     * @inheritdoc
     */
    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "A command bell slams through the silence: all eyes snap toward you.",
            "You step into a Spartan-imposing Janissary barracks.",
            "",
            "Stone walls are lined with sabres, spears, and shields in rigid military order.",
            "Mounted weapons cast hard shadows that make the room feel constantly on alert.",
            "",
            "A heavy command desk is covered with campaign maps and marked battle routes.",
            "The atmosphere is disciplined, oppressive, and unmistakably threatening.",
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

        if (alias === "inspect-barracks") {
            return new TextActionResult([
                "You scan the barracks: weapons line the walls in strict order.",
                "Pinned maps and coded markings cover the command desk.",
                "The room feels militaristic, controlled, and full of tension.",
            ]);
        }

        // Legacy aliases kept for backward compatibility.
        if (alias === "back-start") {
            gameService.getPlayerSession().currentRoom = StartupRoom.Alias;

            return new StartupRoom().examine();
        }

        if (alias === "leave-barracks") {
            gameService.getPlayerSession().currentRoom = KadiRoom.Alias;

            return new KadiRoom().examine();
        }

        if (alias === "go-throne-room") {
            gameService.getPlayerSession().currentRoom = "throne-room";

            const room: Room | undefined = gameService.getGameObjectByAlias("throne-room") as Room | undefined;

            return room?.examine();
        }

        return undefined;
    }
}

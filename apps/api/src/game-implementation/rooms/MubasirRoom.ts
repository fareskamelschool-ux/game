import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Action } from "@api/game-base/actions/Action";
import { Simple, SimpleAction } from "@api/game-base/actions/SimpleAction";
import { GameObject } from "@api/game-base/gameObjects/GameObject";
import { Room } from "@api/game-base/gameObjects/Room";
import { gameService } from "@api/global";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { TurnLampOnAction } from "../actions/TurnLampOnAction";
import {
    executePalaceMapAction,
    getPalaceMapActions,
    unlockPalaceMap
} from "../services/PalaceMapService";
import { BriefItem } from "../items/BriefItem";
import { LampItem } from "../items/LampItem";
import { isTakeableItemAlias, TakeItemAction } from "../actions/TakeItemAction";
import { PlayerSession } from "../types";
import { KadiRoom } from "./KadiRoom";

/**
 * Tutorial room where the player receives the first unlocks.
 */
export class MubasirRoom extends Room implements Simple { // inheritance, dit is ook de interface, regels van Simple
    public static readonly Alias: string = "MubasirRoom"; // abstraction toegangelijk buiten af zonder dat gebruiker weet hoe t werkt
    private static readonly TypewriterSpeed: number = 28; // encapsulation
    public constructor() {
        super(MubasirRoom.Alias);
    }

    public name(): string {
        return "MubasirRoom";
    }

    public images(): string[] {
        const session: PlayerSession = gameService.getPlayerSession();
        const isLampOn: boolean = session.mubasirLampOnUntil > Date.now();
        const hasBriefInInventory: boolean = session.inventory.includes(BriefItem.Alias);

        if (!session.mubasirRoomExamined) {
            return ["mubasirroom"];
        }

        const lampImage: string = isLampOn ? "lampaan" : "lampuit";
        const images: string[] = ["mubasirroom", lampImage];

        if (isLampOn && !hasBriefInInventory) {
            images.push("brief");
        }

        return images;
    }

    // start als intro geklikt word, dat de knop weggaat
    public actions(): Action[] { // polyformisme actions parent class overgeschreven hier
        const session: PlayerSession = gameService.getPlayerSession();
        const hasTakeableItemInRoom: boolean = this.objects().some(object => isTakeableItemAlias(object.alias));
        const isLampOn: boolean = session.mubasirLampOnUntil > Date.now();
        const hasBriefInInventory: boolean = session.inventory.includes(BriefItem.Alias);
        const hasReadIntro: boolean = session.mubasirIntroRead;
        const hasExaminedRoom: boolean = session.mubasirRoomExamined;

        const actions: Action[] = [];

        if (!hasReadIntro) {
            actions.push(new SimpleAction("read-intro", "Read intro"));

            return actions;
        }

        actions.push(
            new SimpleAction("read-intro", "Read intro"),
            new SimpleAction("examine-room", "Examine")
        );

        if (!hasExaminedRoom) {
            return actions;
        }

        actions.push(new TurnLampOnAction());

        if (hasTakeableItemInRoom) {
            actions.push(new TakeItemAction());
        }

        if (isLampOn || hasBriefInInventory) {
            actions.push(new SimpleAction("open brief", "open brief"));
        }

        const mapActions: Action[] = getPalaceMapActions(MubasirRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [...actions, ...mapActions];
    }

    public simple(alias: string): ActionResult | undefined { // vangt de klik op van de knop examine room
        const mapResult: ActionResult | undefined = executePalaceMapAction(alias);

        if (mapResult) {
            return mapResult;
        }

        if (alias === "read-intro") {
            gameService.getPlayerSession().mubasirIntroRead = true;

            return new TextActionResult([
                this.renderTypewriterText([
                    "Welcome, Mubaşir.",
                    "You stand in your private study within the Topkapi Palace.",
                    "A modest yet orderly workspace filled with documents, maps, and records of past investigations.",
                    "",
                    "You are the court investigator — entrusted with uncovering the truth in times of uncertainty.",
                    "Tonight, the Sultan lies dead, and the stability of the empire hangs in the balance.",
                    "",
                    "Every detail matters. Every word spoken may conceal a secret.",
                    "In a palace built on power and intrigue, trust must be earned.",
                    "",
                    "This room will guide you through the basics of your investigation.",
                    "Examine your surroundings carefully and prepare yourself for what lies ahead.",
                    "",
                    "Use Examine to investigate the room and begin your mission.",
                ]),
            ]);
        }

        if (alias === "examine-room") {
            const session: PlayerSession = gameService.getPlayerSession();

            if (!session.mubasirIntroRead) {
                return new TextActionResult([
                    "Read the intro first before examining the room",
                ]);
            }

            session.mubasirRoomExamined = !session.mubasirRoomExamined; // dit is met de boolean soort van aan en uit knop

            if (!session.mubasirRoomExamined) { // checkt of het false is ! = niet,
                session.mapOpen = false;
                session.mubasirLampOnUntil = 0; // hier word de map weggehaald en lamp uit

                return new TextActionResult([
                    "You stop investigating. The map and lamp are now hidden.",
                ]);
            }

            unlockPalaceMap();

            return new TextActionResult([
                this.renderTypewriterText([
                    "You carefully examine the room.", // regel 75 actie
                    "You notice a lamp and a letter on the desk.",
                    "The palace map has been unlocked.",
                ]),
            ]);
        }

        // Legacy aliases kept for backward compatibility.
        if (alias === "go-kadi-room") {
            if (!gameService.getPlayerSession().mubasirBriefRead) {
                return new TextActionResult([
                    "Read the brief first before going to Kadi Efendi.",
                ]);
            }

            gameService.getPlayerSession().currentRoom = KadiRoom.Alias;

            return new KadiRoom().examine();
        }

        if (alias === "back-start") {
            gameService.getPlayerSession().currentRoom = "startup";

            return new TextActionResult([""]);
        }

        if (alias === "open brief") {
            const session: PlayerSession = gameService.getPlayerSession();
            const isLampOn: boolean = session.mubasirLampOnUntil > Date.now();
            const hasBriefInInventory: boolean = session.inventory.includes(BriefItem.Alias);

            if (!isLampOn && !hasBriefInInventory) {
                return new TextActionResult([
                    "You need to turn the lamp on before u can open the letter",
                ]);
            }

            session.mubasirBriefRead = true;

            return new TextActionResult([
                "<inhoudbrief-component></inhoudbrief-component>",
            ]);
        }

        // Legacy aliases kept for backward compatibility.
        if (TurnLampOnAction.LegacyAliases.has(alias)) {
            return new TurnLampOnAction().execute(alias, [this]);
        }

        return undefined;
    }

    public examine(): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();

        if (!session.mubasirIntroRead) {
            return new TextActionResult([
                "Read the intro first before examining the room",
            ]);
        }

        if (session.mubasirRoomExamined) {
            return new TextActionResult([
                "The room is open. Use Examine to close the map and lamp.",
            ]);
        }
        else {
            return new TextActionResult([
                "Use Examine to open the map and lamp.",
            ]);
        }
    }

    /**
     * @inheritdoc
     */
    public objects(): GameObject[] {
        const session: PlayerSession = gameService.getPlayerSession();
        const isLampOn: boolean = session.mubasirLampOnUntil > Date.now();
        const hasBriefInInventory: boolean = session.inventory.includes(BriefItem.Alias);

        if (!session.mubasirRoomExamined) {
            return [];
        }

        const objects: GameObject[] = [new LampItem()];

        if (isLampOn && !hasBriefInInventory) {
            objects.push(new BriefItem());
        }

        return objects;
    }

    /**
     * Render multiline room text using the shared typewriter web component.
     *
     * @param lines Text lines to animate.
     *
     * @returns Markup for the typewriter-text component.
     */
    private renderTypewriterText(lines: string[]): string { // abstraction
        const text: string = lines.join("\n\n");
        const encodedText: string = encodeURIComponent(text);

        return `<typewriter-text data-text="${encodedText}" speed="${MubasirRoom.TypewriterSpeed}" sound-src="/assets/sounds/TypeWriter.mp3" sound-volume="0.25"></typewriter-text>`;
    }
}

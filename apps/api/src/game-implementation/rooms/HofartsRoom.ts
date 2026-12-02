import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Action } from "@api/game-base/actions/Action";
import { Simple, SimpleAction } from "@api/game-base/actions/SimpleAction";
import { TalkAction } from "@api/game-base/actions/TalkAction";
import { GameObject } from "@api/game-base/gameObjects/GameObject";
import { Room } from "@api/game-base/gameObjects/Room";
import { gameService } from "@api/global";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { CourtPhysicianCharacter } from "../characters/CourtPhysicianCharacter";
import { PoisonEvidenceItem } from "../items/PoisonEvidenceItem";
import {
    executePalaceMapAction,
    getPalaceMapActions,
    grantInventoryItem,
    unlockPalaceMap
} from "../services/PalaceMapService";
import { PlayerSession } from "../types";

/**
 * Medical chamber room for interactions with the palace physician.
 */
export class HofartsRoom extends Room implements Simple { // inheritance
    /** Alias of the Hofarts room. */
    public static readonly Alias: string = "HofartsRoom";
    private static readonly InspectLogbookAlias: string = "inspect-logbook"; // encapsulation
    private static readonly AnalyzeMedicalCupAlias: string = "analyze-medical-cup";
    private static readonly CollectPoisonEvidenceAlias: string = "collect-poison-evidence";
    private static readonly TypewriterSpeed: number = 28;

    public constructor() {
        super(HofartsRoom.Alias);
    }

    public name(): string {
        return "Court Physician's chamber";
    }

    public images(): string[] {
        return ["HofartsKamer"];
    }

    public objects(): GameObject[] {
        return [new CourtPhysicianCharacter()];
    }

    public actions(): Action[] { // polymorfisme
        const session: PlayerSession = gameService.getPlayerSession();
        const hasReadRoomIntro: boolean = session.hofartsIntroRead;
        const hasCupAnalyzed: boolean = session.hofartsCupAnalyzed;
        const hasPoisonInInventory: boolean = session.inventory.includes(PoisonEvidenceItem.Alias);
        const canCollectPoisonEvidence: boolean = hasCupAnalyzed && !hasPoisonInInventory;
        const mapActions: Action[] = getPalaceMapActions(HofartsRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        if (!hasReadRoomIntro) {
            return [
                new SimpleAction("read-about-room", "Read about the room"),
                ...mapActions,
            ];
        }

        const actions: Action[] = [
            new TalkAction(),
            new SimpleAction(HofartsRoom.AnalyzeMedicalCupAlias, "Analyze medical cup"),
            new SimpleAction(HofartsRoom.InspectLogbookAlias, "Inspect logbook"),
        ];

        if (canCollectPoisonEvidence) {
            actions.push(new SimpleAction(HofartsRoom.CollectPoisonEvidenceAlias, "Add poison to inventory"));
        }

        return [
            ...actions,
            ...mapActions,
        ];
    }

    public examine(): ActionResult | undefined {
        unlockPalaceMap();

        return new TextActionResult([
            "You have entered the Court Physician's chamber.",
        ]);
    }

    public simple(alias: string): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();
        const mapResult: ActionResult | undefined = executePalaceMapAction(alias);

        if (mapResult) {
            return mapResult;
        }

        if (alias === "read-about-room") {
            if (session.hofartsIntroRead) {
                return new TextActionResult([
                    "You already read about this room.",
                ]);
            }

            session.hofartsIntroRead = true;

            return new TextActionResult([
                this.renderTypewriterText([
                    "You enter the chamber of the Court Physician.",
                    "Tables are covered with medical instruments, jars of herbs, and anatomical drawings.",
                    "The scent of herbs and chemicals fills the air.",
                    "The Court Physician looks up from his workbench.",
                ]),
            ]);
        }

        if ( // oude namen werken nog
            alias === HofartsRoom.InspectLogbookAlias ||
            alias === "inspect-medical-Journal" ||
            alias === "inspect-medical-desk"
        ) {
            return new TextActionResult([
                "<hofartsbrief-component></hofartsbrief-component>",
            ]);
        }

        if (alias === HofartsRoom.AnalyzeMedicalCupAlias) {
            session.hofartsCupAnalyzed = true;
            const alreadyCollected: boolean = session.inventory.includes(PoisonEvidenceItem.Alias);

            return new TextActionResult([
                this.renderPoisonModal(alreadyCollected),
            ]);
        }

        if (alias === HofartsRoom.CollectPoisonEvidenceAlias) {
            if (!session.hofartsCupAnalyzed) {
                return new TextActionResult([
                    "First analyze the medical cup before adding poison evidence.",
                ]);
            }

            if (session.inventory.includes(PoisonEvidenceItem.Alias)) {
                return new TextActionResult([
                    "Poison evidence is already in your inventory.",
                    this.renderPoisonModal(true),
                ]);
            }

            grantInventoryItem(PoisonEvidenceItem.Alias);

            return new TextActionResult([
                "Poison evidence has been added to your inventory.",
                this.renderPoisonModal(true),
            ]);
        }

        return undefined;
    }

    /**
     * Render multiline room text using the shared typewriter web component.
     *
     * @param lines Text lines to animate.
     *
     * @returns Markup for the typewriter-text component.
     */
    private renderTypewriterText(lines: string[]): string {
        const text: string = lines.join("\n\n");
        const encodedText: string = encodeURIComponent(text);

        return `<typewriter-text data-text="${encodedText}" speed="${HofartsRoom.TypewriterSpeed}" sound-src="/assets/sounds/TypeWriter.mp3" sound-volume="0.25"></typewriter-text>`;
    }

    /**
     * Render the poison modal component with current collect state.
     *
     * @param collected Whether poison evidence has already been collected.
     *
     * @returns Markup for the poison modal component.
     */
    private renderPoisonModal(collected: boolean): string { // abstraction
        return `<poisensultan-component data-collected="${collected}"></poisensultan-component>`;
    }
}

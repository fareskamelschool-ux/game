import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TalkActionResult } from "../../game-base/actionResults/TalkActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Talk, TalkChoice } from "../../game-base/actions/TalkAction";
import { Character } from "../../game-base/gameObjects/Character";
import { gameService } from "../../global";
import { TestamentItem } from "../items/TestamentItem";
import { KadiDialogueCompletedCode, TestamentCollectedCode } from "../services/PalaceMapService";
import { PlayerSession } from "../types";

/**
 * Character representing Kadi Efendi in the judicial chamber.
 */
export class KadiEfendiCharacter extends Character implements Talk {
    /** Alias of this character. */
    public static readonly Alias: string = "kadi-efendi";
    /** Session code that unlocks the discreet investigation follow-up. */
    private static readonly NaturalCauseBranchUnlockedCode: string = "kadi-natural-cause-branch-unlocked";
    /** Choice ID for questioning the natural-death conclusion. */
    private static readonly AskNaturalCauseChoiceId: number = 1;
    /** Choice ID for asking who discovered the body. */
    private static readonly AskBodyFoundByChoiceId: number = 2;
    /** Choice ID for discussing the discovered testament. */
    private static readonly AskAboutTestamentChoiceId: number = 4;
    /** Choice ID for confirming the discreet investigation mission. */
    private static readonly AcceptDiscreetInvestigationChoiceId: number = 11;
    /** Session code set after asking the natural-cause question once. */
    private static readonly AskedNaturalCauseChoiceCode: string = "kadi-choice-asked-natural-cause";
    /** Session code set after asking who found the body once. */
    private static readonly AskedBodyFoundByChoiceCode: string = "kadi-choice-asked-body-found-by";
    /** Session code set after accepting discreet investigation once. */
    private static readonly AcceptedDiscreetInvestigationChoiceCode: string = "kadi-choice-accepted-discreet-investigation";
    /** Session code set after asking about testament once. */
    private static readonly AskedAboutTestamentChoiceCode: string = "kadi-choice-asked-about-testament";
    /** Choice ID for ending the conversation. */
    private static readonly StopTalkingChoiceId: number = 99;

    /**
     * Create a new Kadi Efendi character instance.
     */
    public constructor() {
        super(KadiEfendiCharacter.Alias);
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
    public talk(choiceId?: number): ActionResult | undefined {
        if (choiceId === KadiEfendiCharacter.StopTalkingChoiceId) {
            this.markChoiceAsUsed(KadiDialogueCompletedCode);

            return new TextActionResult([
                "Kadi Efendi nods and returns to his records.",
            ]);
        }

        if (choiceId === KadiEfendiCharacter.AskNaturalCauseChoiceId) {
            const sessionCodes: string[] = gameService.getPlayerSession().codes;

            this.markChoiceAsUsed(KadiEfendiCharacter.AskedNaturalCauseChoiceCode);

            if (!sessionCodes.includes(KadiEfendiCharacter.NaturalCauseBranchUnlockedCode)) {
                sessionCodes.push(KadiEfendiCharacter.NaturalCauseBranchUnlockedCode);
            }

            const choices: TalkChoice[] = [];

            if (!this.hasChoiceBeenUsed(KadiEfendiCharacter.AcceptedDiscreetInvestigationChoiceCode)) {
                choices.push(new TalkChoice(
                    KadiEfendiCharacter.AcceptDiscreetInvestigationChoiceId,
                    "I will investigate discreetly."
                ));
            }

            if (!this.hasChoiceBeenUsed(KadiEfendiCharacter.AskedBodyFoundByChoiceCode)) {
                choices.push(new TalkChoice(KadiEfendiCharacter.AskBodyFoundByChoiceId, "Who found the body?"));
            }

            choices.push(new TalkChoice(KadiEfendiCharacter.StopTalkingChoiceId, "Stop talking"));

            return new TalkActionResult(
                this,
                [
                    "Kadi Efendi: A natural death seems plausible, but there is no certainty.",
                    "The physicians found no clear external injuries, yet the timeline still does not add up.",
                    "Investigate this discreetly and report only to me once you have something concrete.",
                ],
                choices
            );
        }

        if (choiceId === KadiEfendiCharacter.AskBodyFoundByChoiceId) {
            this.markChoiceAsUsed(KadiEfendiCharacter.AskedBodyFoundByChoiceCode);

            return this.createDialogue([
                "Kadi Efendi: The chief chamberlain found him at first light, when the morning audience did not begin on time.",
                "Two palace guards and a court physician witnessed the chamber being opened.",
                "Their testimonies align, but each of them seemed unnaturally tense.",
            ]);
        }

        if (choiceId === KadiEfendiCharacter.AskAboutTestamentChoiceId) {
            if (!this.hasTestamentEvidence()) {
                return this.createDialogue([
                    "Kadi Efendi: Bring me the document first.",
                    "Without the testament itself, we can only speculate.",
                ]);
            }

            this.markChoiceAsUsed(KadiEfendiCharacter.AskedAboutTestamentChoiceCode);

            return this.createDialogue([
                "Kadi Efendi: This wording is legally unusual for a royal testament.",
                "The structure feels prepared for a political power shift, not a natural succession.",
                "Keep this document safe. It may become critical evidence.",
            ]);
        }

        if (choiceId === KadiEfendiCharacter.AcceptDiscreetInvestigationChoiceId) {
            if (!gameService.getPlayerSession().codes.includes(KadiEfendiCharacter.NaturalCauseBranchUnlockedCode)) {
                return this.createDialogue([
                    "Kadi Efendi: First I need to know how you view the natural-death conclusion.",
                    "Ask me why I still consider that conclusion uncertain.",
                ]);
            }

            this.markChoiceAsUsed(KadiEfendiCharacter.AcceptedDiscreetInvestigationChoiceCode);

            return this.createDialogue([
                "Kadi Efendi: Good. Start with the bedchamber and the private writing desk.",
                "If anyone asks, you are verifying court records, not investigating a death.",
                "Bring me your findings before rumors spread through the palace.",
                "Search thoroughly and report only what you can prove.",
            ]);
        }

        return this.createDialogue(
            [
                "Kadi Efendi: Mubasir, thank you for coming so quickly.",
                "The Sultan was found dead in his chambers before dawn.",
                "At first glance, the physicians say it appears to be a natural death.",
                "Ask what you need. We must establish the truth before panic spreads through the palace.",
            ]
        );
    }

    /**
     * Create dialogue output with recurring question choices.
     *
     * @param text Dialogue lines to show before choices.
     *
     * @returns Talk action result.
     */
    private createDialogue(text: string[]): TalkActionResult {
        const choices: TalkChoice[] = [];

        if (!this.hasChoiceBeenUsed(KadiEfendiCharacter.AskedNaturalCauseChoiceCode)) {
            choices.push(new TalkChoice(KadiEfendiCharacter.AskNaturalCauseChoiceId, "How do you know it was natural?"));
        }

        if (!this.hasChoiceBeenUsed(KadiEfendiCharacter.AskedBodyFoundByChoiceCode)) {
            choices.push(new TalkChoice(KadiEfendiCharacter.AskBodyFoundByChoiceId, "Who found the body?"));
        }

        if (!this.hasChoiceBeenUsed(KadiEfendiCharacter.AcceptedDiscreetInvestigationChoiceCode)) {
            choices.push(new TalkChoice(KadiEfendiCharacter.AcceptDiscreetInvestigationChoiceId, "I will investigate discreetly."));
        }

        if (
            this.hasTestamentEvidence() &&
            !this.hasChoiceBeenUsed(KadiEfendiCharacter.AskedAboutTestamentChoiceCode)
        ) {
            choices.push(new TalkChoice(KadiEfendiCharacter.AskAboutTestamentChoiceId, "I found a testament."));
        }

        choices.push(new TalkChoice(KadiEfendiCharacter.StopTalkingChoiceId, "Stop talking"));

        return new TalkActionResult(
            this,
            text,
            choices
        );
    }

    /**
     * Check whether the player has evidence that a testament was found.
     */
    private hasTestamentEvidence(): boolean {
        const session: PlayerSession = gameService.getPlayerSession();

        return session.inventory.includes(TestamentItem.Alias) || session.codes.includes(TestamentCollectedCode);
    }

    /**
     * Mark one dialogue choice as used in current session.
     *
     * @param code Session code for a dialogue choice.
     */
    private markChoiceAsUsed(code: string): void {
        const sessionCodes: string[] = gameService.getPlayerSession().codes;

        if (!sessionCodes.includes(code)) {
            sessionCodes.push(code);
        }
    }

    /**
     * Check if a dialogue choice was already used in this session.
     *
     * @param code Session code for a dialogue choice.
     *
     * @returns True when already used.
     */
    private hasChoiceBeenUsed(code: string): boolean {
        return gameService.getPlayerSession().codes.includes(code);
    }
}

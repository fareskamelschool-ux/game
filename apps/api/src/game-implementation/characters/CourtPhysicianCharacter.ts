import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TalkActionResult } from "@api/game-base/actionResults/TalkActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { TalkChoice } from "@api/game-base/actions/TalkAction";
import { Character } from "@api/game-base/gameObjects/Character";
import { gameService } from "@api/global";
import { PlayerSession } from "../types";

/**
 * Court character representing the physician in the Hofarts room.
 */
export class CourtPhysicianCharacter extends Character {
    /** Alias used to reference the Court Physician character. */
    public static readonly Alias: string = "court-physician";
    /** Choice ID for asking about poison. */
    private static readonly AskPoisonChoiceId: number = 2;
    /** Choice ID for asking where arsenic can be obtained. */
    private static readonly AskArsenicSourceChoiceId: number = 4;
    /** Typing speed in milliseconds for physician dialogue. */
    private static readonly TypewriterSpeed: number = 28;
    public constructor() {
        super(CourtPhysicianCharacter.Alias);
    }

    public name(): string {
        return "Court Physician";
    }

    public talk(choiceId?: number): ActionResult | undefined {
        const session: PlayerSession = gameService.getPlayerSession();

        if (choiceId === CourtPhysicianCharacter.AskPoisonChoiceId) {
            session.hofartsPoisonQuestionAsked = true;
            session.hofartsArsenicQuestionAsked = false;

            return this.createDialogue([
                "\"Is it possible the Sultan was poisoned?\"",
                this.renderTypewriterText(
                    "\"Some poisons leave almost no visible trace. Only a proper chemical analysis could reveal the truth.\""
                ),
            ]);
        }

        if (choiceId === CourtPhysicianCharacter.AskArsenicSourceChoiceId) {
            session.hofartsPoisonQuestionAsked = false;
            session.hofartsArsenicQuestionAsked = false;

            return new TextActionResult([
                "\"Where could someone in the palace obtain arsenic?\"",
                this.renderTypewriterText(
                    "\"Arsenic is not something that can be obtained easily. Only certain traders deal in such dangerous substances. Within the palace, there is one merchant who supplies rare herbs and chemicals to the court. If someone needed arsenic, that merchant would likely be the source.\""
                ),
            ]);
        }

        return new TalkActionResult(
            this,
            [
                this.renderTypewriterText(
                    "\"Mubaşir, I have examined the body of the Sultan. At first glance it appears to be a natural death, but something about it troubles me.\""
                ),
            ],
            this.getChoices()
        );
    }

    /**
     * Build dialogue output with the default choices.
     *
     * @param text Dialogue lines to display.
     *
     * @returns Talk result with available follow-up choices.
     */
    private createDialogue(text: string[]): TalkActionResult {
        return new TalkActionResult(this, text, this.getChoices());
    }

    /**
     * Build the list of available talk choices.
     *
     * @returns Dialogue choices for this character.
     */
    private getChoices(): TalkChoice[] {
        const session: PlayerSession = gameService.getPlayerSession();

        if (session.hofartsArsenicQuestionAsked) {
            return this.getAllChoices();
        }

        if (session.hofartsPoisonQuestionAsked) {
            return [
                new TalkChoice(CourtPhysicianCharacter.AskArsenicSourceChoiceId, "Where could someone in the palace obtain arsenic?"),
            ];
        }

        return [
            new TalkChoice(CourtPhysicianCharacter.AskPoisonChoiceId, "Is it possible the Sultan was poisoned?"),
        ];
    }

    /**
     * Build the full list of available talk choices.
     *
     * @returns All dialogue choices for this character.
     */
    private getAllChoices(): TalkChoice[] {
        return [
            new TalkChoice(CourtPhysicianCharacter.AskPoisonChoiceId, "Is it possible the Sultan was poisoned?"),
            new TalkChoice(CourtPhysicianCharacter.AskArsenicSourceChoiceId, "Where could someone in the palace obtain arsenic?"),
        ];
    }

    /**
     * Render text using the shared typewriter web component.
     *
     * @param text Text to animate.
     *
     * @returns Markup for the typewriter-text component.
     */
    private renderTypewriterText(text: string): string {
        const encodedText: string = encodeURIComponent(text);

        return `<typewriter-text data-text="${encodedText}" speed="${CourtPhysicianCharacter.TypewriterSpeed}" sound-src="/assets/sounds/TypeWriter.mp3" sound-volume="0.25"></typewriter-text>`;
    }
}

import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Character } from "../../game-base/gameObjects/Character";

/**
 * Court merchant operating the inner palace market post.
 */
export class TuccarCharacter extends Character {
    /** Alias used for the Tuccar character. */
    public static readonly Alias: string = "tuccar";

    /**
     * Create a new Tuccar character instance.
     */
    public constructor() {
        super(TuccarCharacter.Alias);
    }

    /**
     * @inheritdoc
     */
    public name(): string {
        return "Tuccar";
    }

    /**
     * @inheritdoc
     */
    public talk(_choiceId?: number): ActionResult | undefined {
        return new TextActionResult([
            "Tuccar: Welkom, Mubasir. Kan ik u helpen met... zeldzame goederen?",
            "Zijn glimlach is beleefd, maar zijn handen blijven onrustig boven de toonbank bewegen.",
        ]);
    }
}

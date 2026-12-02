import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Character } from "@api/game-base/gameObjects/Character";

/**
 * Character representing the Byzantine Envoy in the throne room assembly.
 */
export class ByzantineEnvoyCharacter extends Character {
    /** Alias of the Byzantine Envoy character. */
    public static readonly Alias: string = "byzantine-envoy";

    public constructor() {
        super(ByzantineEnvoyCharacter.Alias);
    }

    public name(): string {
        return "Byzantine Envoy";
    }

    public talk(): ActionResult | undefined {
        return new TextActionResult([
            "The Byzantine Envoy observes the court with diplomatic restraint.",
            "\"The empire watches this verdict with great interest.\"",
        ]);
    }
}

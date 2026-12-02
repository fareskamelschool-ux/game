import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Action } from "../../game-base/actions/Action";
import { TalkAction } from "../../game-base/actions/TalkAction";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { AccuseAction } from "../actions/AccuseAction";
import { ReturnToBarracksAction } from "../actions/ReturnToBarracksAction";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { ByzantineEnvoyCharacter } from "../characters/ByzantineEnvoyCharacter";
import { CourtPhysicianCharacter } from "../characters/CourtPhysicianCharacter";
import { CrownPrinceCharacter } from "../characters/CrownPrinceCharacter";
import { GrandVizierCharacter } from "../characters/GrandVizierCharacter";
import { KadiEfendiCharacter } from "../characters/KadiEfendiCharacter";
import { PalaceServantCharacter } from "../characters/PalaceServantCharacter";
import { ValideSultanCharacter } from "../characters/ValideSultanCharacter";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";
import { getPalaceMapActions } from "../services/PalaceMapService";
import { PlayerSession } from "../types";
import { JanissaryGeneralCharacter } from "./JanissaryBarracksRoom";

/**
 * Throne room where the final court assembly gathers for judgment.
 */
export class ThroneRoom extends Room {
    /** Alias of this room. */
    public static readonly Alias: string = "throne-room";

    public constructor() {
        super(ThroneRoom.Alias);
    }

    public name(): string {
        return "Throne Room";
    }

    public images(): string[] {
        return ["throneroom"];
    }

    public actions(): Action[] {
        const session: PlayerSession = gameService.getPlayerSession();
        const hasAccuseToken: boolean = session.inventory.includes(KadiEfendiRingItem.Alias);
        const hasAccusationsLeft: boolean = session.accuseAttemptsRemaining > 0;
        const mapActions: Action[] = getPalaceMapActions(ThroneRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new TalkAction(),
            ...(hasAccuseToken && hasAccusationsLeft ? [new AccuseAction()] : []),
            new ReturnToBarracksAction(),
            ...mapActions,
        ];
    }

    public objects(): GameObject[] {
        return [
            new KadiEfendiCharacter(),
            new ValideSultanCharacter(),
            new CrownPrinceCharacter(),
            new JanissaryGeneralCharacter(),
            new GrandVizierCharacter(),
            new CourtPhysicianCharacter(),
            new PalaceServantCharacter(),
            new ByzantineEnvoyCharacter(),
        ];
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "You enter the Throne Room, where the court stands assembled in full ceremony.",
            "Velvet banners, bronze braziers, and polished marble amplify every whisper in the hall.",
            "Kadi Efendi, the Valide Sultan, the Crown Prince, the Janissary General, the Grand Vizier, the Court Physician,",
            "a silent palace servant, and the Byzantine Envoy all stand present before the throne.",
            "The atmosphere is formal, ceremonial, and charged with tension.",
        ]);
    }
}

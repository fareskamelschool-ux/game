import { ActionResult } from "@api/game-base/actionResults/ActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { Action } from "@api/game-base/actions/Action";
import { Simple, SimpleAction } from "@api/game-base/actions/SimpleAction";
import { ExamineAction } from "@api/game-base/actions/ExamineAction";
import { TalkAction } from "@api/game-base/actions/TalkAction";
import { GameObject } from "@api/game-base/gameObjects/GameObject";
import { Room } from "@api/game-base/gameObjects/Room";
import { gameService } from "@api/global";
import { CompareAction } from "../actions/CompareAction";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { isTakeableItemAlias, TakeItemAction } from "../actions/TakeItemAction";
import { ValideSultanCharacter } from "../characters/ValideSultanCharacter";
import { MilitaryInsigniaItem } from "../items/MilitaryInsigniaItem";
import { PersonalDiaryItem } from "../items/PersonalDiaryItem";
import { TestamentItem } from "../items/TestamentItem";
import { executePalaceMapAction, getPalaceMapActions } from "../services/PalaceMapService";
import { JanissaryBarracksRoom } from "./JanissaryBarracksRoom";

/**
 * Chamber room for interactions with the Valide Sultan.
 */
export class ValideRoom extends Room implements Simple {
    /** Alias of the Valide Sultan chamber. */
    public static readonly Alias: string = "Valideroom";

    public constructor() {
        super(ValideRoom.Alias);
    }

    public name(): string {
        return "Chambers of the Valide Sultan";
    }

    public images(): string[] {
        const hasPersonalDiary: boolean = gameService.getPlayerSession().inventory.includes(PersonalDiaryItem.Alias);
        const hasMilitaryInsignia: boolean = gameService.getPlayerSession().inventory.includes(MilitaryInsigniaItem.Alias);
        const images: string[] = ["layers/valide_room", "validesultan"];

        if (!hasPersonalDiary) {
            images.push("valide-diary");
        }

        if (!hasMilitaryInsignia) {
            images.push("valide-insignia");
        }

        return images;
    }

    public objects(): GameObject[] {
        return [
            new ValideSultanCharacter(),
            new PersonalDiaryItem(),
            new MilitaryInsigniaItem(),
        ];
    }

    public actions(): Action[] {
        const hasTestament: boolean = gameService.getPlayerSession().inventory.includes(TestamentItem.Alias);
        const hasTakeableItemInRoom: boolean = this.objects().some(object => isTakeableItemAlias(object.alias));
        const mapActions: Action[] = getPalaceMapActions(ValideRoom.Alias)
            .map(action => new PalaceMapAction(action.alias, action.name));

        return [
            new ExamineAction(),
            new TalkAction(),
            ...(hasTestament ? [new CompareAction()] : []),
            ...(hasTakeableItemInRoom ? [new TakeItemAction()] : []),
            new SimpleAction("go-janissary-barracks", "Go to the Janissary General's barracks"),
            ...mapActions,
        ];
    }

    public examine(): ActionResult | undefined {
        return new TextActionResult([
            "You enter the private chambers of the Valide Sultan.",
            "Heavy carpets and framed family portraits reflect her rank and authority.",
            "The room is perfectly ordered, yet the silence carries visible grief.",
            "Every detail makes clear she is powerful, but mourning.",
        ]);
    }

    public simple(alias: string): ActionResult | undefined {
        if (alias === "go-janissary-barracks") {
            gameService.getPlayerSession().currentRoom = JanissaryBarracksRoom.Alias;

            return new JanissaryBarracksRoom().examine();
        }

        return executePalaceMapAction(alias);
    }
}

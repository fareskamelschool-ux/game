import { afterEach, describe, expect, test, vi } from "vitest";
import { TalkActionResult } from "@api/game-base/actionResults/TalkActionResult";
import { TextActionResult } from "@api/game-base/actionResults/TextActionResult";
import { TalkAction } from "@api/game-base/actions/TalkAction";
import { gameService } from "@api/global";
import { KadiEfendiCharacter } from "@api/game-implementation/characters/KadiEfendiCharacter";
import { KadiRoom } from "@api/game-implementation/rooms/KadiRoom";

describe("Kadi room dialogue", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test("includes Kadi Efendi as talkable character", () => {
        vi.spyOn(gameService, "getPlayerSession").mockReturnValue({
            currentRoom: KadiRoom.Alias,
            inventory: [],
            codes: [],
            mapOpen: false,
            mapUnlocked: false,
            mubasirIntroRead: false,
            mubasirRoomExamined: false,
            mubasirLampOnUntil: 0,
        });

        const room: KadiRoom = new KadiRoom();

        expect(room.actions().some(action => action.alias === TalkAction.Alias)).toBe(true);
        expect(room.objects().some(object => object.alias === KadiEfendiCharacter.Alias)).toBe(true);
    });

    test("starts level-1 dialogue on talk", () => {
        const character: KadiEfendiCharacter = new KadiEfendiCharacter();
        const result: TalkActionResult | undefined = character.talk() as TalkActionResult | undefined;

        expect(result).toBeInstanceOf(TalkActionResult);
        expect(result?.text[0]).toContain("Kadi Efendi");
        expect(result?.choices).toHaveLength(4);
        expect(result?.choices.map(choice => choice.id)).toEqual([1, 2, 3, 99]);
        expect(result?.choices.map(choice => choice.text)).toEqual([
            "How do you know it was natural?",
            "Who found the body?",
            "May I investigate his quarters?",
            "Stop talking",
        ]);
    });

    test("talk action executes on Kadi Efendi", () => {
        const action: TalkAction = new TalkAction();
        const result: TalkActionResult | undefined = action.execute("talk", [new KadiEfendiCharacter()]) as TalkActionResult | undefined;

        expect(result).toBeInstanceOf(TalkActionResult);
    });

    test("responds to natural-cause question", () => {
        const character: KadiEfendiCharacter = new KadiEfendiCharacter();
        const result: TextActionResult | undefined = character.talk(1) as TextActionResult | undefined;

        expect(result).toBeInstanceOf(TextActionResult);
        expect(result?.text.join(" ")).toContain("no visible wounds");
    });

    test("responds to body-discovery question", () => {
        const character: KadiEfendiCharacter = new KadiEfendiCharacter();
        const result: TextActionResult | undefined = character.talk(2) as TextActionResult | undefined;

        expect(result).toBeInstanceOf(TextActionResult);
        expect(result?.text.join(" ")).toContain("chief chamberlain");
    });

    test("responds to quarters-investigation question", () => {
        const character: KadiEfendiCharacter = new KadiEfendiCharacter();
        const result: TextActionResult | undefined = character.talk(3) as TextActionResult | undefined;

        expect(result).toBeInstanceOf(TextActionResult);
        expect(result?.text.join(" ")).toContain("inspect his quarters");
    });
});

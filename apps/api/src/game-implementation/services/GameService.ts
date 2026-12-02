import { BaseGameService } from "../../game-base/services/BaseGameService";
import { GameObject } from "../../game-base/gameObjects/GameObject";
import { PlayerSession } from "../types";
import { StartupRoom } from "../rooms/StartupRoom";
import { IntroRoom } from "../rooms/IntroRoom";
import { MubasirRoom } from "../rooms/MubasirRoom";
import { KadiRoom } from "../rooms/KadiRoom";
import { SultanRoom } from "../rooms/SultanRoom";
import { ValideRoom } from "../rooms/ValideRoom";
import { Bookitem } from "../items/BookItem";
import { CupItem } from "../items/CupItem";
import { KadiEfendiCharacter } from "../characters/KadiEfendiCharacter";
import { CourtPhysicianCharacter } from "../characters/CourtPhysicianCharacter";
import { ValideSultanCharacter } from "../characters/ValideSultanCharacter";
import { JanissaryBarracksRoom, JanissaryGeneralCharacter } from "../rooms/JanissaryBarracksRoom";
import { MilitaryPlanningDocumentsItem } from "../items/MilitaryPlanningDocumentsItem";
import { AntechamberRoom } from "../rooms/AntechamberRoom";
import { TakeItemAction } from "../actions/TakeItemAction";
import { BriefItem } from "../items/BriefItem";
import { JanissaryOrdersItem } from "../items/JanissaryOrdersItem";
import { LampItem } from "../items/LampItem";
import { PoisonEvidenceItem } from "../items/PoisonEvidenceItem";
import { PalaceMapAction } from "../actions/PalaceMapAction";
import { TurnLampOnAction } from "../actions/TurnLampOnAction";
import { HofartsRoom } from "../rooms/HofartsRoom";
import { ShowEvidenceAction } from "../actions/ShowEvidenceAction";
import { MedicalCupItem } from "../items/MedicalCupItem";
import { PersonalDiaryItem } from "../items/PersonalDiaryItem";
import { TestamentItem } from "../items/TestamentItem";
import { MilitaryInsigniaItem } from "../items/MilitaryInsigniaItem";
import { CompareAction } from "../actions/CompareAction";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";
import { ThroneRoom } from "../rooms/ThroneRoom";
import { ReturnToBarracksAction } from "../actions/ReturnToBarracksAction";
import { AccuseAction } from "../actions/AccuseAction";
import { CrownPrinceCharacter } from "../characters/CrownPrinceCharacter";
import { GrandVizierCharacter } from "../characters/GrandVizierCharacter";
import { PalaceServantCharacter } from "../characters/PalaceServantCharacter";
import { ByzantineEnvoyCharacter } from "../characters/ByzantineEnvoyCharacter";
import { TuccarRoom } from "../rooms/TuccarRoom";
import { TuccarCharacter } from "../characters/TuccarCharacter";

/**
 * Implementation of the game service used to operate the game engine
 */
export class GameService extends BaseGameService<PlayerSession> {
    /**
     * Create a new instance of the game service
     */
    public constructor() {
        super("game");

        // Rooms
        this.registerGameObject(StartupRoom);
        this.registerGameObject(IntroRoom);
        this.registerGameObject(MubasirRoom);
        this.registerGameObject(KadiRoom);
        this.registerGameObject(SultanRoom);
        this.registerGameObject(ValideRoom);
        this.registerGameObject(JanissaryBarracksRoom);
        this.registerGameObject(HofartsRoom);
        this.registerGameObject(AntechamberRoom);
        this.registerGameObject(ThroneRoom);
        this.registerGameObject(TuccarRoom);

        // Items
        this.registerGameObject(Bookitem);
        this.registerGameObject(MilitaryPlanningDocumentsItem);
        this.registerGameObject(BriefItem);
        this.registerGameObject(JanissaryOrdersItem);
        this.registerGameObject(LampItem);
        this.registerGameObject(PoisonEvidenceItem);
        this.registerGameObject(CupItem);
        this.registerGameObject(MedicalCupItem);
        this.registerGameObject(PersonalDiaryItem);
        this.registerGameObject(MilitaryInsigniaItem);
        this.registerGameObject(TestamentItem);
        this.registerGameObject(KadiEfendiRingItem);

        // Characters
        this.registerGameObject(KadiEfendiCharacter);
        this.registerGameObject(ValideSultanCharacter);
        this.registerGameObject(JanissaryGeneralCharacter);
        this.registerGameObject(CourtPhysicianCharacter);
        this.registerGameObject(CrownPrinceCharacter);
        this.registerGameObject(GrandVizierCharacter);
        this.registerGameObject(PalaceServantCharacter);
        this.registerGameObject(ByzantineEnvoyCharacter);
        this.registerGameObject(TuccarCharacter);

        // Actions
        this.registerAction(TakeItemAction);
        this.registerAction(PalaceMapAction);
        this.registerAction(TurnLampOnAction);
        this.registerAction(ShowEvidenceAction);
        this.registerAction(CompareAction);
        this.registerAction(ReturnToBarracksAction);
        this.registerAction(AccuseAction);
    }

    /**
     * @inheritdoc
     */
    public createNewPlayerSession(): PlayerSession {
        return {
            currentRoom: StartupRoom.Alias,
            inventory: [],
            evidence: [],
            codes: [],
            mapOpen: false,
            mapUnlocked: false,
            hofartsIntroRead: false,
            hofartsCupAnalyzed: false,
            hofartsPoisonQuestionAsked: false,
            hofartsArsenicQuestionAsked: false,
            mubasirIntroRead: false,
            mubasirRoomExamined: false,
            mubasirBriefRead: false,
            mubasirLampOnUntil: 0,
            kadiRingRevealed: false,
            warningLog: [],
            accuseAttemptsRemaining: 2,
        };
    }

    /**
     * Get player session and backfill fields for older persisted sessions.
     *
     * @returns Player session with all required fields initialized.
     */
    public getPlayerSession(): PlayerSession {
        const session: PlayerSession = super.getPlayerSession();

        if (!Array.isArray(session.inventory)) {
            session.inventory = [];
        }

        if (!Array.isArray(session.evidence)) {
            session.evidence = [];
        }

        if (!Array.isArray(session.codes)) {
            session.codes = [];
        }

        if (typeof session.mapOpen !== "boolean") {
            session.mapOpen = false;
        }

        if (typeof session.mapUnlocked !== "boolean") {
            session.mapUnlocked = false;
        }

        if (typeof session.mubasirIntroRead !== "boolean") {
            session.mubasirIntroRead = false;
        }

        if (typeof session.mubasirRoomExamined !== "boolean") {
            session.mubasirRoomExamined = false;
        }

        if (typeof session.mubasirBriefRead !== "boolean") {
            session.mubasirBriefRead = false;
        }

        session.mubasirLampOnUntil = typeof session.mubasirLampOnUntil === "number"
            ? session.mubasirLampOnUntil
            : 0;

        if (typeof session.kadiRingRevealed !== "boolean") {
            session.kadiRingRevealed = false;
        }

        if (!Array.isArray(session.warningLog)) {
            session.warningLog = [];
        }

        if (typeof session.accuseAttemptsRemaining !== "number") {
            session.accuseAttemptsRemaining = 2;
        }

        return session;
    }

    /**
     * Get the contents of the player inventory as a list of game objects instances
     *
     * @returns List of game object instances. Can be empty when no game objects were found.
     */
    public getGameObjectsFromInventory(): GameObject[] {
        return this.getGameObjectsByAliases(this.getPlayerSession().inventory);
    }
}

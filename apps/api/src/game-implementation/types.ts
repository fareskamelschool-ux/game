/**
 * Represents all data that should be stored for a player
 *
 * @remarks Can only contain JSON data types
 */
export type PlayerSession = {
    /** alias als de speler in de kamer is */
    currentRoom: string;
    /** List of game object aliases the player owns */
    inventory: string[];
    /** List of item aliases that count as formal evidence */
    evidence: string[];
    /** Collected code aliases used to unlock rooms */
    codes: string[];
    /** True when the palace map is open in the UI */
    mapOpen: boolean;
    /** True once the palace map has been unlocked in the Mubasir room */
    mapUnlocked: boolean;
    /** True once the Hofarts room intro text has been read */
    hofartsIntroRead: boolean;
    /** True once the medical cup has been analyzed in the Hofarts room */
    hofartsCupAnalyzed: boolean;
    /** True once the poison question was asked to the Court Physician */
    hofartsPoisonQuestionAsked: boolean;
    /** True once the arsenic-source question was asked to the Court Physician */
    hofartsArsenicQuestionAsked: boolean;
    /** checkt of het al op het scherm gekomen is  */
    mubasirIntroRead: boolean;
    /** True once the player has examined the Mubasir room */
    mubasirRoomExamined: boolean;
    /** True once the player has opened/read the brief in the Mubasir room */
    mubasirBriefRead: boolean;
    /** timestamp (ms) tot wanneer de lamp aan moet blijven */
    mubasirLampOnUntil: number;
    /** True once the hidden ring in Kadi Efendi room has been revealed */
    kadiRingRevealed: boolean;
    /** Ordered warning entries shown to the player during the investigation */
    warningLog: string[];
    /** Remaining number of accusations the player can make */
    accuseAttemptsRemaining: number;
};

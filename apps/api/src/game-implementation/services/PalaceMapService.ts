import { ActionResult } from "../../game-base/actionResults/ActionResult";
import { TextActionResult } from "../../game-base/actionResults/TextActionResult";
import { Room } from "../../game-base/gameObjects/Room";
import { gameService } from "../../global";
import { PlayerSession } from "../types";
import { JanissaryOrdersItem } from "../items/JanissaryOrdersItem";
import { TestamentItem } from "../items/TestamentItem";
import { KadiEfendiRingItem } from "../items/KadiEfendiRingItem";

export type PalaceMapActionDefinition = {
    /** Action alias for this map command. */
    alias: string;
    /** Action label for this map command. */
    name: string;
};

/** Session code set once the Kadi dialogue has been explicitly closed by the player. */
export const KadiDialogueCompletedCode: string = "kadi-dialogue-completed";
// Medical cup
export const MedicalCupItem: string = "medical-cup";
// bewijs beker
export const MedicalCupPossibleEvidenceCode: string = "medical-cup-possible-evidence";
/** Code set once the testament has been collected by the player. */
export const TestamentCollectedCode: string = "testament-collected";
/** Inventory item required to unlock the Janissary Barracks. */
export const JanissaryOrdersItemAlias: string = JanissaryOrdersItem.Alias;
/** Code required to unlock the Valide Sultan chamber. */
export const ValideAudienceSealCode: string = "valide-audience-seal";

type LockRequirement = {
    /** Human-readable requirement text shown to the player. */
    label: string;
    /** Returns true if the current player session satisfies this requirement. */
    met: (session: PlayerSession) => boolean;
};

type PalaceRoomDefinition = {
    /** Alias of the room. */
    alias: string;
    /** Display name shown in map UI. */
    name: string;
    /** Optional lock requirement. */
    requirement?: LockRequirement;
    /** True when this room can currently be entered by navigation. */
    canNavigate?: boolean;
};

/** Map room state prepared for display. */
type PalaceRoomState = {
    /** Alias of the room. */
    alias: string;
    /** Display name of the room. */
    name: string;
    /** Whether this room is unlocked for the player. */
    unlocked: boolean;
    /** Optional lock explanation for this room. */
    lockReason?: string;
    /** Whether this room is the current room. */
    isCurrent: boolean;
    /** True if this room can be navigated to. */
    canNavigate: boolean;
};

const PalaceRooms: PalaceRoomDefinition[] = [
    { alias: "startup", name: "Startpagina" },
    { alias: "intro", name: "Intro" },
    { alias: "MubasirRoom", name: "Mubaşir kamer" },
    {
        alias: "KadiRoom",
        name: "Kadi Efendi",
        requirement: {
            label: "Read the brief in the Mubasir room",
            met: session => session.mubasirBriefRead,
        },
    },
    {
        alias: "sultan-private",
        name: "Sultan privé",
        requirement: {
            label: "Kadi Efendi's Ring in inventory",
            met: session => session.inventory.includes(KadiEfendiRingItem.Alias),
        },
    },
    {
        alias: "Valideroom",
        name: "Valide Sultan",
        requirement: {
            label: "Testament als bewijs",
            met: session =>
                session.codes.includes(TestamentCollectedCode) ||
                session.inventory.includes(TestamentItem.Alias),
        },
    },
    {
        alias: "janissary-barracks",
        name: "Janitsaar kazerne",
    },
    {
        alias: "tuccar-room",
        name: "Tuccar",
    },
    {
        alias: "throne-room",
        name: "Throne Room",
    },
    { alias: "HofartsRoom", name: "Hofarts" },
];

/**
 * Build all map actions for the current room.
 *
 * @param currentRoomAlias Current room alias from the player session.
 *
 * @returns List of action definitions used to open or navigate through the palace map.
 */
export function getPalaceMapActions(currentRoomAlias: string): PalaceMapActionDefinition[] {
    const session: PlayerSession = gameService.getPlayerSession();

    if (!session.mapUnlocked) {
        return [];
    }

    if (!session.mapOpen) {
        return [{ alias: "palace-map:read", name: "Read Map" }];
    }

    const actions: PalaceMapActionDefinition[] = [{ alias: "palace-map:close", name: "Close Map" }];
    const roomStates: PalaceRoomState[] = getPalaceRoomStates(currentRoomAlias);

    for (const room of roomStates) {
        const isAccessible: boolean = room.unlocked && room.canNavigate;
        const status: string = isAccessible ? "Unlocked" : "Locked";
        const currentLabel: string = room.isCurrent ? " (Current room)" : "";
        const requirement: string = isAccessible || !room.lockReason
            ? ""
            : ` - Required: ${room.lockReason}`;
        const name: string = `Map: ${room.name} [${status}]${currentLabel}${requirement}`;

        actions.push({ alias: `palace-map:go:${room.alias}`, name });
    }

    return actions;
}

/**
 * Handle map-related simple actions.
 *
 * @param alias Alias of the simple action.
 *
 * @returns Result for the requested map action or `undefined` when unhandled.
 */
export function executePalaceMapAction(alias: string): ActionResult | undefined {
    const session: PlayerSession = gameService.getPlayerSession();

    if (alias === "palace-map:read" || alias === "read-map") {
        if (!session.mapUnlocked) {
            return new TextActionResult([
                "De kaart is nog niet beschikbaar.",
                "Bereik eerst de Mubaşir kamer om de kaart te ontgrendelen.",
            ]);
        }

        session.mapOpen = true;

        return new TextActionResult(buildMapOverviewText(session.currentRoom));
    }

    if (alias === "palace-map:close" || alias === "close-map") {
        session.mapOpen = false;

        return new TextActionResult(["You close the palace map."]);
    }

    if (!(alias.startsWith("palace-map:go:") || alias.startsWith("map-go:"))) {
        return undefined;
    }

    const targetAlias: string = alias.startsWith("palace-map:go:")
        ? alias.substring("palace-map:go:".length)
        : alias.substring("map-go:".length);
    const targetState: PalaceRoomState | undefined = getPalaceRoomStates(session.currentRoom)
        .find(room => room.alias === targetAlias);

    if (!targetState) {
        return new TextActionResult(["Unknown room selected on the map."]);
    }

    if (targetState.isCurrent) {
        return new TextActionResult([`You are already in ${targetState.name}.`]);
    }

    if (!targetState.unlocked) {
        session.mapOpen = true;

        return new TextActionResult([
            "Nog niet toegankelijk.",
            targetState.lockReason
                ? `Vereist: ${targetState.lockReason}.`
                : "Vereiste voor deze kamer is nog niet behaald.",
        ]);
    }

    if (!targetState.canNavigate) {
        session.mapOpen = true;

        return new TextActionResult([
            "Deze locatie is nog niet toegankelijk.",
            "Nog niet beschikbaar in deze build.",
        ]);
    }

    const room: Room | undefined = gameService.getGameObjectByAlias(targetAlias) as Room | undefined;

    if (!room) {
        session.mapOpen = true;

        return new TextActionResult([
            "Deze kamer is nog niet beschikbaar.",
            "Selecteer een andere kamer op de kaart.",
        ]);
    }

    session.currentRoom = targetAlias;
    session.mapOpen = false;

    return room.examine();
}

/**
 * Unlock the palace map for the current player.
 */
export function unlockPalaceMap(): void {
    const session: PlayerSession = gameService.getPlayerSession();

    session.mapUnlocked = true;
}

/**
 * Add a code to player session once.
 *
 * @param code Code alias to add.
 */
export function grantCode(code: string): void {
    const session: PlayerSession = gameService.getPlayerSession();

    if (!session.codes.includes(code)) {
        session.codes.push(code);
    }
}

/**
 * Add an item alias to inventory once.
 *
 * @param itemAlias Item alias to add.
 */
export function grantInventoryItem(itemAlias: string): void {
    const session: PlayerSession = gameService.getPlayerSession();

    if (!session.inventory.includes(itemAlias)) {
        session.inventory.push(itemAlias);
    }
}

/**
 * Add an item alias to formal evidence once.
 *
 * @param itemAlias Item alias to add as evidence.
 */
export function grantEvidenceItem(itemAlias: string): void {
    const session: PlayerSession = gameService.getPlayerSession();

    if (!Array.isArray(session.evidence)) {
        session.evidence = [];
    }

    if (!session.evidence.includes(itemAlias)) {
        session.evidence.push(itemAlias);
    }
}

/**
 * Build readable map overview text with room status labels.
 *
 * @param currentRoomAlias Current room alias.
 *
 * @returns Text lines used when opening the map.
 */
function buildMapOverviewText(currentRoomAlias: string): string[] {
    const rooms: PalaceRoomState[] = getPalaceRoomStates(currentRoomAlias);
    const encodedMapData: string = encodeURIComponent(JSON.stringify(rooms));

    return [
        "<strong>Palace map</strong>",
        `<palace-map data-map="${encodedMapData}"></palace-map>`,
        "Klik op een kamer-marker op de kaart om te navigeren.",
    ];
}

/**
 * Get room states for all rooms on the palace map.
 *
 * @param currentRoomAlias Current room alias.
 *
 * @returns List of map room states.
 */
function getPalaceRoomStates(currentRoomAlias: string): PalaceRoomState[] {
    const session: PlayerSession = gameService.getPlayerSession();

    return PalaceRooms.map(room => {
        const unlocked: boolean = room.requirement ? room.requirement.met(session) : true;
        const canNavigate: boolean = room.canNavigate ?? true;
        const lockReason: string | undefined = !unlocked
            ? room.requirement?.label
            : !canNavigate
                ? "Not available in current build"
                : undefined;

        return {
            alias: room.alias,
            name: room.name,
            unlocked: unlocked,
            lockReason: lockReason,
            isCurrent: room.alias === currentRoomAlias,
            canNavigate: canNavigate,
        };
    });
}

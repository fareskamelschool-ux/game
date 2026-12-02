import { css, htmlArray } from "@web/helpers/webComponents";

type PalaceMapRoom = {
    /** Room alias used for navigation action. */
    alias: string;
    /** Display name of the room. */
    name: string;
    /** Whether this room is currently unlocked. */
    unlocked: boolean;
    /** Optional reason shown when room is locked. */
    lockReason?: string;
    /** Whether this room is currently active. */
    isCurrent: boolean;
    /** True if this room can be navigated to in current build. */
    canNavigate?: boolean;
};

type MarkerPosition = {
    /** Horizontal position in percent of map image width. */
    x: number;
    /** Vertical position in percent of map image height. */
    y: number;
};

const markerPositions: Record<string, MarkerPosition> = {
    "startup": { x: 10, y: 82 },
    "intro": { x: 26, y: 72 },
    "MubasirRoom": { x: 40, y: 65 },
    "KadiRoom": { x: 50, y: 49 },
    "sultan-private": { x: 59, y: 42 },
    "Valideroom": { x: 66, y: 33 },
    "janissary-barracks": { x: 78, y: 54 },
    "tuccar-room": { x: 74, y: 43 },
    "throne-room": { x: 86, y: 39 },
    "HofartsRoom": { x: 71, y: 46 },
};

const styles: string = css`
    :host {
        display: block;
        margin: 0;
        position: fixed;
        inset: 0;
        z-index: 200;
    }

    .backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.72);
    }

    .modal {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(96vw, 1100px);
        max-height: 92vh;
        overflow: hidden;
        border: 1px solid #8e7d4f;
        background: #1d1811;
        box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5);
        padding: 14px;
        display: flex;
        flex-direction: column;
    }

    .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
    }

    .title {
        color: #d8c28c;
        margin: 0;
    }

    .close {
        border: 1px solid #8e7d4f;
        background: #433521;
        color: #f5ead0;
        padding: 6px 10px;
        cursor: pointer;
        font-family: inherit;
    }

    .layout {
        flex: 1 1 auto;
        min-height: 0;
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 12px;
        align-items: start;
    }

    .map-wrap {
        position: relative;
        border: 1px solid rgba(216, 194, 140, 0.25);
        background: #100c08;
        align-self: start;
    }

    .map-image {
        display: block;
        width: 100%;
        height: auto;
        min-height: 280px;
        object-fit: cover;
    }

    .marker {
        position: absolute;
        transform: translate(-50%, -50%);
        border: 1px solid #8e7d4f;
        background: #5d4b2e;
        color: #f8f0da;
        padding: 4px 8px;
        cursor: pointer;
        font-family: inherit;
        font-size: 12px;
        white-space: nowrap;
    }

    .marker.current {
        background: #2d6a45;
        border-color: #76c699;
    }

    .marker.locked {
        background: #4a3f35;
        color: #bfb3a3;
    }

    .legend {
        border: 1px solid rgba(216, 194, 140, 0.25);
        padding: 10px;
        color: #f4ead2;
        max-height: 100%;
        overflow-y: auto;
    }

    .legend h4 {
        margin: 0 0 6px 0;
        color: #d8c28c;
    }

    .legend p {
        margin: 0 0 8px 0;
        line-height: 1.3;
    }

    .status-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }

    .status-item {
        border-bottom: 1px solid rgba(216, 194, 140, 0.2);
        padding: 6px 0;
        line-height: 1.3;
    }

    .status-item:last-child {
        border-bottom: none;
    }

    .status-tag {
        color: #d8c28c;
    }

    @media (max-width: 900px) {
        .layout {
            grid-template-columns: 1fr;
        }
    }
`;

/**
 * Clickable palace map modal with a Topkapi outside image and room markers.
 */
export class PalaceMapComponent extends HTMLElement {
    /**
     * Render component contents when attached to DOM.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const rooms: PalaceMapRoom[] = this.parseRooms();

        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <div class="backdrop"></div>
            <div class="modal">
                <div class="header">
                    <p class="title">Topkapi Palace Map</p>
                    <button class="close" data-alias="close-map">Close</button>
                </div>
                <div class="layout">
                    <div class="map-wrap">
                        <img class="map-image" src="/assets/img/map/topkapi-palace-outside.png" alt="Topkapi Palace outside map" />
                        ${rooms.map(room => this.renderMarker(room))}
                    </div>
                    <div class="legend">
                        <h4>Rooms</h4>
                        <ul class="status-list">
                            ${rooms.map(room => this.renderRoomStatus(room))}
                        </ul>
                    </div>
                </div>
            </div>
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
        this.bindEvents();
    }

    /**
     * Parse map room data from the `data-map` attribute.
     *
     * @returns Parsed room array, or empty list when data is invalid.
     */
    private parseRooms(): PalaceMapRoom[] {
        const encoded: string = this.getAttribute("data-map") ?? "";

        if (!encoded) {
            return [];
        }

        try {
            const json: string = decodeURIComponent(encoded);
            const parsed: unknown = JSON.parse(json);

            if (!Array.isArray(parsed)) {
                return [];
            }

            return parsed.filter((room): room is PalaceMapRoom => typeof room === "object" && room !== null);
        }
        catch {
            return [];
        }
    }

    /**
     * Render a clickable map marker for a room.
     *
     * @param room Room data.
     *
     * @returns HTML string for the marker.
     */
    private renderMarker(room: PalaceMapRoom): string {
        const position: MarkerPosition = markerPositions[room.alias] ?? { x: 50, y: 50 };
        const locked: boolean = !room.unlocked || room.canNavigate === false;
        const disabled: string = locked || room.isCurrent ? "disabled" : "";
        const markerClass: string = room.isCurrent ? "marker current" : locked ? "marker locked" : "marker";
        const title: string = locked
            ? `Locked - ${room.lockReason ?? "Nog niet beschikbaar"}`
            : room.isCurrent
                ? "Current room"
                : "Klik om te navigeren";

        return `
            <button
                class="${markerClass}"
                style="left:${position.x}%; top:${position.y}%;"
                data-alias="map-go:${room.alias}"
                title="${title}"
                ${disabled}
            >
                ${room.name}
            </button>
        `;
    }

    /**
     * Render room status details for the sidebar.
     *
     * @param room Room data.
     *
     * @returns HTML string for room status.
     */
    private renderRoomStatus(room: PalaceMapRoom): string {
        const isLocked: boolean = !room.unlocked || room.canNavigate === false;
        const status: string = room.isCurrent
            ? "Current"
            : isLocked
                ? "Locked"
                : "Unlocked";
        const reason: string = isLocked && room.lockReason
            ? ` - ${room.lockReason}`
            : "";

        return `<li class="status-item"><strong>${room.name}</strong><br /><span class="status-tag">${status}</span>${reason}</li>`;
    }

    /**
     * Bind click handlers for all action buttons in the map modal.
     */
    private bindEvents(): void {
        const root: ShadowRoot | null = this.shadowRoot;

        if (!root) {
            return;
        }

        const actionButtons: NodeListOf<HTMLButtonElement> = root.querySelectorAll("button[data-alias]");

        actionButtons.forEach(button => {
            button.addEventListener("click", () => {
                const alias: string | null = button.getAttribute("data-alias");

                if (!alias) {
                    return;
                }

                this.dispatchEvent(new CustomEvent("palace-map-action", {
                    detail: { alias: alias },
                    bubbles: true,
                    composed: true,
                }));
            });
        });
    }
}

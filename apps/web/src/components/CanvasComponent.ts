import { ActionReference, DefaultGameState, GameObjectReference, GameState } from "@shared/types";
import { css, html, htmlArray } from "../helpers/webComponents";
import { GameEventService } from "../services/GameEventService";
import { GameRouteService } from "../services/GameRouteService";
import { Page } from "../enums/Page";

type PalaceMapActionEvent = CustomEvent<{ alias: string }>;
type InventoryUseEvent = CustomEvent<{ alias: string }>;
const characterObjectAliases: Set<string> = new Set([
    "kadi-efendi",
    "valide-sultan",
    "janissary-general",
    "crown-prince",
    "grand-vizier",
    "court-physician",
    "palace-servant",
    "byzantine-envoy",
]);
const compareObjectAliases: Set<string> = new Set([
    "personal-diary",
]);
const showEvidenceObjectAliases: Set<string> = new Set([
    "valide-sultan",
]);

/** CSS affecting the {@link CanvasComponent} */
const styles: string = css`
    :host {
        font-family: "Onesize";
        width: 100%;
        max-width: 1024px;
        height: 100%;
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: auto auto 1fr auto;
        grid-column-gap: 0px;
        grid-row-gap: 0px;
    }

    .title {
        text-align: center;
        margin-top: 10px;
        overflow: auto;
    }

    .header {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        margin-top: 10px;
        width: 100%;
    }

    .header img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        image-rendering: pixelated;
    }


    .header img:nth-child(n + 2) {
        position: absolute;
    }

    .header img.valide-sultan-character {
        position: absolute;
        right: 12%;
        bottom: 6%;
        width: clamp(180px, 24vw, 340px);
        height: auto;
        object-fit: contain;
        image-rendering: auto;
        pointer-events: none;
    }

    .room-text-overlay {
        position: absolute;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        width: min(92%, 860px);
        z-index: 4;
        pointer-events: none;
    }

    .room-text-overlay-panel {
        background: rgba(0, 0, 0, 0.68);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 10px;
        padding: 10px 12px;
        max-height: min(24vh, 180px);
        overflow-y: auto;
        color: #fff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.8);
    }

    .room-text-overlay-panel p {
        margin: 0 0 8px 0;
    }

    .room-text-overlay-panel p:last-child {
        margin-bottom: 0;
    }

    .sultan-room-overlay {
        position: absolute;
        left: 50%;
        bottom: 20px;
        transform: translateX(-50%);
        width: min(90%, 780px);
        pointer-events: auto;
        z-index: 5;
    }

    .sultan-room-overlay-panel {
        background: rgba(0, 0, 0, 0.72);
        border-radius: 12px;
        padding: 14px 16px;
        max-height: 42vh;
        overflow: auto;
        pointer-events: auto;
        touch-action: pan-y;
        -webkit-overflow-scrolling: touch;
    }

    .mubasir-room-base-wrap {
        position: relative;
        width: 100%;
    }

    .mubasir-room-base-wrap img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        image-rendering: pixelated;
        display: block;
    }

    .mubasir-room-base-wrap img.mubasir-room-base {
        width: 100%;
        max-width: 100%;
        margin-left: 0;
    }

    .mubasir-room-overlay {
        position: absolute;
        left: 50%;
        bottom: 20px;
        transform: translateX(-50%);
        width: min(90%, 780px);
        pointer-events: none;
    }

    .header > .mubasir-room-base-wrap {
        z-index: 1;
    }

    .header > mubassir-component,
    .header > mubassir-brief,
    .header > mubassir-lamp {
        z-index: 2;
    }

    .header > .mubasir-room-overlay {
        z-index: 3;
    }

    .mubasir-room-overlay-panel {
        background: rgba(0, 0, 0, 0.7);
        border-radius: 12px;
        padding: 14px 16px;
        max-height: min(28vh, 220px);
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior: contain;
    }

    .mubasir-room-overlay-panel typewriter-text {
        display: block;
        max-width: 100%;
        word-break: break-word;
    }

    .content {
        flex-grow: 1;
        overflow: auto;
        margin-top: 10px;
        padding: 0 10px;
    }

    .content p {
        margin: 0 0 10px 0;
        color:  white
    }

    .content p:last-of-type {
        margin: 0;
    }

    .footer {
        border-radius: 10px 10px 0 0;
        background-color: #52478b;
        border: 1px solid #332c57;
        margin-top: 10px;
        min-height: 105px;
        height: auto;
    }

    .footer.janissary-barracks {
        min-height: 170px;
        height: auto;
    }

    .footer .buttons {
        display: flex;
        flex-direction: column;
        overflow: visible;
        padding: 10px 10px 0 10px;
    }

    .footer .button {
        background-color: #7f6ed7;
        border: 1px solid #332c57;
        padding: 5px 10px;
        margin: 0 0 10px 10px;
        text-transform: uppercase;
        cursor: pointer;
        display: inline-block;
        user-select: none;
    }

    .footer .button.active,
    .footer .button:hover {
        background-color: #332c57;
    }

    .accuse-entry {
        position: fixed;
        top: 50px;
        left: 10px;
        z-index: 100;
        pointer-events: auto;
    }

    .accuse-button {
        background-color: #7f6ed7;
        border: 1px solid #332c57;
        padding: 5px 10px;
        text-transform: uppercase;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        user-select: none;
    }

    .accuse-button.active,
    .accuse-button:hover {
        background-color: #332c57;
    }

    .accuse-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(10, 7, 20, 0.78);
        display: grid;
        place-items: center;
        padding: 16px;
        z-index: 101;
    }

    .accuse-modal {
        width: min(520px, 100%);
        max-height: min(80vh, 640px);
        overflow: auto;
        background: #f4ecd5;
        border: 2px solid #4f3a18;
        border-radius: 14px;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
        color: #211506;
        padding: 16px;
    }

    .accuse-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 12px;
    }

    .accuse-title {
        font-size: 1.05rem;
        letter-spacing: 0.03em;
        margin: 0;
    }

    .accuse-close {
        border: 1px solid #4f3a18;
        background: #d8c7a2;
        color: #211506;
        cursor: pointer;
        padding: 6px 10px;
        text-transform: uppercase;
    }

    .accuse-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 8px;
    }

    .accuse-target {
        border: 1px solid #4f3a18;
        background: #7b5a2e;
        color: #fff7e3;
        cursor: pointer;
        padding: 8px 10px;
        text-transform: uppercase;
        text-align: left;
    }
`;

/**
 * Represents the Canvas page
 */
export class CanvasComponent extends HTMLElement {
    /** Instance of the game event service */
    private readonly _gameEventService: GameEventService = new GameEventService();
    /** Instance of the game route service */
    private readonly _gameRouteService: GameRouteService = new GameRouteService();

    /** Current game state */
    private _currentGameState?: DefaultGameState;
    /** Current active action button */
    private _selectedActionButton?: ActionReference;
    /** Current active game object buttons */
    private _selectedGameObjectButtons: Set<GameObjectReference> = new Set<GameObjectReference>();
    /** Tracks if intro text typing has finished */
    private _isIntroTextComplete: boolean = false;
    /** Tracks whether the brief modal should currently be shown. */
    private _showBriefModal: boolean = false;
    /** Whether the accuse modal is currently open. */
    private _isAccuseOpen: boolean = false;
    /** Last known room alias */
    private _lastRoomAlias?: string;
    /** Bound event handler reference */
    private readonly _onIntroTextComplete: EventListener = () => {
        if (!this._currentGameState || this._currentGameState.roomAlias !== "intro") {
            return;
        }

        this._isIntroTextComplete = true;
        this.render();
    };

    /** Bound map action handler */
    private readonly _onPalaceMapAction: EventListener = event => {
        void this.handlePalaceMapAction(event as PalaceMapActionEvent);
    };

    /** Bound inventory use handler */
    private readonly _onInventoryUse: EventListener = event => {
        void this.handleInventoryUse(event as InventoryUseEvent);
    };

    /** Bound brief close handler */
    private readonly _onBriefModalClosed: EventListener = () => {
        this._showBriefModal = false;
        this.render();
    };

    /**
     * The "constructor" of a Web Component
     */
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.addEventListener("intro-text-complete", this._onIntroTextComplete);
        this.addEventListener("palace-map-action", this._onPalaceMapAction);
        this.addEventListener("inventory-use", this._onInventoryUse);
        this.addEventListener("brief-modal-closed", this._onBriefModalClosed);

        void this.refreshGameState();
    }

    /**
     * Cleanup listeners.
     */
    public disconnectedCallback(): void {
        this.removeEventListener("intro-text-complete", this._onIntroTextComplete);

        this.removeEventListener("palace-map-action", this._onPalaceMapAction);
        this.removeEventListener("inventory-use", this._onInventoryUse);
        this.removeEventListener("brief-modal-closed", this._onBriefModalClosed);
    }

    /**
     * Refresh the current game state
     */
    private async refreshGameState(): Promise<void> {
        const state: GameState = await this._gameRouteService.getGameState();

        this.updateGameState(state);
    }

    /**
     * Update the canvas to the provided game state
     *
     * @param state Game state to update the canvas to
     */
    private updateGameState(state: GameState): void {
        // Handle switching pages, if requested.
        if (state.type === "switch-page") {
            this._gameEventService.switchPage(state.page as Page);

            return;
        }

        // Reset the component
        this._currentGameState = state;
        this._showBriefModal = state.text.some(line => line.trim() === "<inhoudbrief-component></inhoudbrief-component>");

        if (state.roomAlias !== this._lastRoomAlias) {
            this._isIntroTextComplete = state.roomAlias !== "intro";
            this._lastRoomAlias = state.roomAlias;
        }

        this._selectedActionButton = undefined;
        this._selectedGameObjectButtons.clear();

        // Refresh the web component
        this.render();
    }

    /**
     * Render the contents of this page
     */
    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const elements: HTMLElement[] = htmlArray`
            <style>
            ${styles}
        </style>

        ${this.renderInventoryEntry()}
        ${this.renderAccuseEntry()}
        ${this.renderTitle()}
        ${this.renderHeader()}
        ${this.renderContent()}
            ${this.renderFooter()}
        `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.firstChild.remove();
        }

        this.shadowRoot.append(...elements);

        this.shadowRoot.querySelector("#accuse-button")?.addEventListener("click", () => {
            this._isAccuseOpen = !this._isAccuseOpen;
            this.render();
        });

        this.shadowRoot.querySelector(".accuse-close")?.addEventListener("click", () => {
            this._isAccuseOpen = false;
            this.render();
        });

        this.shadowRoot.querySelector(".accuse-backdrop")?.addEventListener("click", event => {
            if (event.target instanceof HTMLElement && event.target.classList.contains("accuse-backdrop")) {
                this._isAccuseOpen = false;
                this.render();
            }
        });

        this.shadowRoot.querySelectorAll<HTMLButtonElement>(".accuse-target").forEach(button => {
            button.addEventListener("click", () => {
                const alias: string = button.dataset.alias ?? "";

                if (!alias) {
                    return;
                }

                this._isAccuseOpen = false;
                void this.executeAccuse(alias);
            });
        });
    }

    /**
     * Render the title element
     *
     * @returns String with raw HTML for the title element. Can be empty.
     */
    private renderTitle(): string {
        const roomName: string | undefined = this._currentGameState?.roomName;

        if (roomName) {
            return `<div class="title">${roomName}</div>`;
        }

        return "";
    }

    /**
     * Render the header element
     *
     * @returns String with raw HTML for the header element. Can be empty.
     */
    private renderHeader(): string {
        const roomImages: string[] | undefined = this._currentGameState?.roomImages;
        const hasPalaceMapComponent: boolean = (this._currentGameState?.text ?? [])
            .some(line => line.includes("<palace-map"));
        const typewriterOverlayDataText: string | undefined = this.getTypewriterOverlayDataText();
        const valideOverlayDataText: string | undefined = this.getValideOverlayDataText();
        const roomAlias: string | undefined = this._currentGameState?.roomAlias;
        const mubasirOverlayTextLines: string[] = this.getMubasirOverlayTextLines();

        if (roomImages && roomImages.length > 0) {
            const imageElements: string = roomImages
                .map(url => {
                    if (url === "mubasirroom" && typewriterOverlayDataText) {
                        return `
                            <div class="mubasir-room-base-wrap">
                                <img class="mubasir-room-base" src="/assets/img/rooms/mubasirroom.png" />
                            </div>
                            <div class="mubasir-room-overlay">
                                <div class="mubasir-room-overlay-panel">
                                    <typewriter-text data-text="${typewriterOverlayDataText}" speed="28" sound-src="/assets/sounds/TypeWriter.mp3" sound-volume="0.25"></typewriter-text>
                                </div>
                            </div>
                        `;
                    }

                    if (url === "mubasirroom" && mubasirOverlayTextLines.length > 0 && !hasPalaceMapComponent) {
                        return `
                            <div class="mubasir-room-base-wrap">
                                <img class="mubasir-room-base" src="/assets/img/rooms/mubasirroom.png" />
                            </div>
                            <div class="mubasir-room-overlay">
                                <div class="mubasir-room-overlay-panel">
                                    ${mubasirOverlayTextLines.map(line => `<p>${line}</p>`).join("")}
                                </div>
                            </div>
                        `;
                    }

                    if (url === "Mubassirspeler") {
                        return "<mubassir-component></mubassir-component>";
                    }

                    if (url === "brief") {
                        return "<mubassir-brief></mubassir-brief>";
                    }

                    if (url === "lampuit") {
                        return "<mubassir-lamp></mubassir-lamp>";
                    }

                    if (url === "lampaan") {
                        return "<mubassir-lamp data-on=\"true\"></mubassir-lamp>";
                    }

                    if (url === "RoomKadi") {
                        const hasVisibleKadiRing: boolean = (this._currentGameState?.objects ?? [])
                            .some(object => object.alias === "kadi-efendi-ring");

                        return `<room-kadi-component data-has-ring="${hasVisibleKadiRing ? "true" : "false"}" data-text="${this.encodeRoomText()}"></room-kadi-component>`;
                    }

                    if (url === "JanissaryBarracksOverlay") {
                        return `<janissary-barracks-component data-text="${this.encodeRoomText()}"></janissary-barracks-component>`;
                    }

                    if (url === "sultan-cup") {
                        return "<sultan-cup></sultan-cup>";
                    }

                    if (url === "sultan-testament") {
                        return "<sultan-testament></sultan-testament>";
                    }

                    if (url === "valide-diary") {
                        return "<valide-diary></valide-diary>";
                    }

                    if (url === "valide-insignia") {
                        return "<valide-insignia></valide-insignia>";
                    }

                    if (url === "validesultan") {
                        return "<img class=\"valide-sultan-character\" src=\"/assets/img/rooms/validesultan.png\" alt=\"Valide Sultan\" />";
                    }

                    return `<img src="/assets/img/rooms/${url}.png" />`;
                })
                .join("");
            const sultanOverlay: string = roomAlias === "sultan-private"
                ? `
                    <div class="sultan-room-overlay">
                        <div class="sultan-room-overlay-panel">
                            <typewriter-text data-text="${this.encodeRoomText()}" speed="30"></typewriter-text>
                        </div>
                    </div>
                `
                : "";
            const throneOverlay: string = roomAlias === "throne-room" && !hasPalaceMapComponent
                ? `
                    <div class="sultan-room-overlay">
                        <div class="sultan-room-overlay-panel">
                            <typewriter-text data-text="${this.encodeRoomText()}" speed="30"></typewriter-text>
                        </div>
                    </div>
                `
                : "";

            return `
                <div class="header">
                    ${imageElements}
                    ${valideOverlayDataText
                        ? `
                            <div class="room-text-overlay">
                                <div class="room-text-overlay-panel">
                                    <typewriter-text data-text="${valideOverlayDataText}" speed="28"></typewriter-text>
                                </div>
                            </div>
                        `
                        : ""
                    }
                    ${sultanOverlay}
                    ${throneOverlay}
                </div>
            `;
        }

        return "";
    }

    /**
     * Render the content element
     *
     * @returns String with raw HTML for the content element
     */
    private renderContent(): string {
        const textLines: string[] = this._currentGameState?.text ?? [];
        const roomAlias: string | undefined = this._currentGameState?.roomAlias;
        const hasPalaceMapComponent: boolean = textLines.some(line => line.includes("<palace-map"));
        const hasMubasirTypewriterOverlay: boolean = this.getTypewriterOverlayDataText() !== undefined;
        const hasMubasirOverlayText: boolean = this.getMubasirOverlayTextLines().length > 0;
        const hasKadiOverlay: boolean = (this._currentGameState?.roomImages ?? []).includes("RoomKadi");
        const hasJanissaryOverlay: boolean = (this._currentGameState?.roomImages ?? []).includes("JanissaryBarracksOverlay");
        const hasOverlayRoomContent: boolean = roomAlias === "sultan-private" || roomAlias === "throne-room" || hasKadiOverlay || hasJanissaryOverlay;

        if (hasOverlayRoomContent) {
            if (hasPalaceMapComponent) {
                return `
                    <div class="content">
                        ${textLines.map(text => this.renderTextLine(text)).join("")}
                    </div>
                `;
            }

            return "<div class=\"content\"></div>";
        }

        if (this._currentGameState?.roomAlias === "Valideroom") {
            if (hasPalaceMapComponent) {
                return `
                    <div class="content">
                        ${textLines.map(text => this.renderTextLine(text)).join("")}
                    </div>
                `;
            }

            return "<div class=\"content\"></div>";
        }

        if (hasMubasirTypewriterOverlay) {
            if (hasPalaceMapComponent) {
                const mapTextLines: string = textLines
                    .filter(text => !text.trim().startsWith("<typewriter-text"))
                    .map(text => this.renderTextLine(text))
                    .join("");

                return `
                    <div class="content">
                        ${mapTextLines}
                    </div>
                `;
            }

            return "<div class=\"content\"></div>";
        }

        if (this._currentGameState?.roomAlias === "MubasirRoom" && hasMubasirOverlayText && !hasPalaceMapComponent) {
            return "<div class=\"content\"></div>";
        }

        return `
            <div class="content">
                ${textLines.map(text => this.renderTextLine(text)).join("")}
            </div>
        `;
    }

    /**
     * Render inventory modal if opened.
     *
     * @returns HTML string for inventory modal.
     */
    private renderInventoryEntry(): string {
        if (!this._currentGameState?.inventoryAvailable) {
            return "";
        }

        const inventoryData: string = encodeURIComponent(JSON.stringify(this._currentGameState.inventory));

        return `<inventory-component data-items="${inventoryData}"></inventory-component>`;
    }

    /**
     * Render accuse button and modal when the action is available.
     *
     * @returns HTML string for accuse entry.
     */
    private renderAccuseEntry(): string {
        const actions: ActionReference[] = this._currentGameState?.actions ?? [];
        const hasAccuseAction: boolean = actions.some(action => action.alias === "accuse");

        if (!hasAccuseAction) {
            this._isAccuseOpen = false;

            return "";
        }

        const targets: GameObjectReference[] = (this._currentGameState?.objects ?? [])
            .filter(object => characterObjectAliases.has(object.alias));

        return `
            <div class="accuse-entry">
                <a class="accuse-button ${this._isAccuseOpen ? "active" : ""}" id="accuse-button">
                    Accuse
                </a>
                ${this._isAccuseOpen ? this.renderAccuseModal(targets) : ""}
            </div>
        `;
    }

    /**
     * Render accuse modal HTML.
     *
     * @param targets Characters to accuse.
     *
     * @returns HTML string for accuse modal.
     */
    private renderAccuseModal(targets: GameObjectReference[]): string {
        return `
            <div class="accuse-backdrop">
                <div class="accuse-modal" role="dialog" aria-modal="true" aria-label="Accuse">
                    <div class="accuse-header">
                        <strong class="accuse-title">Accuse</strong>
                        <button class="accuse-close" type="button">Close</button>
                    </div>
                    <ul class="accuse-list">
                        ${targets.map(target => `
                            <li>
                                <button class="accuse-target" type="button" data-alias="${target.alias}">
                                    ${target.name}
                                </button>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            </div>
        `;
    }

    /**
     * Render a line of text in the content area.
     *
     * @param text Text line to render.
     *
     * @returns HTML string for the line.
     */
    private renderTextLine(text: string): string {
        const trimmedText: string = text.trim();

        if (this._currentGameState?.roomAlias === "intro" && this._isIntroTextComplete && trimmedText === "<intro-video></intro-video>") {
            return "<intro-video text-complete=\"true\"></intro-video>";
        }

        if (trimmedText === "<inhoudbrief-component></inhoudbrief-component>") {
            return this._showBriefModal ? trimmedText : "";
        }

        if (trimmedText.startsWith("<") && trimmedText.endsWith(">")) {
            return trimmedText;
        }

        return `<p>${text}</p>`;
    }

    /**
     * Encode room text for usage in web component attributes.
     *
     * @returns URI encoded room text.
     */
    private encodeRoomText(): string {
        const roomText: string = this._currentGameState?.text.join("\n\n") ?? "";

        return encodeURIComponent(roomText);
    }

    /**
     * Read encoded typewriter text from server-provided markup when present.
     *
     * @returns Encoded typewriter text for overlay usage.
     */
    private getTypewriterOverlayDataText(): string | undefined {
        if (this._currentGameState?.roomAlias !== "MubasirRoom") {
            return undefined;
        }

        for (const line of this._currentGameState.text) {
            const trimmedLine: string = line.trim();

            if (!trimmedLine.startsWith("<typewriter-text")) {
                continue;
            }

            const match: RegExpMatchArray | null = trimmedLine.match(/data-text="([^"]+)"/);

            if (match && match[1]) {
                return match[1];
            }
        }

        return undefined;
    }

    /**
     * Read plain Mubasir room feedback lines that should be rendered in the overlay panel.
     *
     * @returns Plain text lines for Mubasir overlay.
     */
    private getMubasirOverlayTextLines(): string[] {
        if (this._currentGameState?.roomAlias !== "MubasirRoom") {
            return [];
        }

        return this._currentGameState.text
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith("<"));
    }

    /**
     * Read plain Valide room lines that should be rendered in the typewriter overlay.
     *
     * @returns Encoded text for Valide overlay or undefined when not applicable.
     */
    private getValideOverlayDataText(): string | undefined {
        if (this._currentGameState?.roomAlias !== "Valideroom") {
            return undefined;
        }

        const plainTextLines: string[] = this._currentGameState.text
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith("<"));

        if (plainTextLines.length === 0) {
            return undefined;
        }

        return encodeURIComponent(plainTextLines.join("\n\n"));
    }

    /**
     * Render the footer element
     *
     * @returns HTML element of the footer
     */
    private renderFooter(): HTMLElement {
        const footerClassName: string = this._currentGameState?.roomAlias === "janissary-barracks"
            ? "footer janissary-barracks"
            : "footer";
        const visibleActions: ActionReference[] = this.getVisibleActions();

        const element: HTMLElement = html`
            <div class="${footerClassName}">
                <div class="buttons">
                    <div>
                        ${visibleActions.map(button => this.renderActionButton(button))}
                    </div>
                    <div>
                        ${this._selectedActionButton
                            ? this.getVisibleObjectsForSelectedAction().map(button => this.renderGameObjectButton(button))
                            : ""
                        }
                    </div>
                </div>
            </div>
        `;

        return element;
    }

    /**
     * Get actions that should be visible in the current room.
     */
    private getVisibleActions(): ActionReference[] {
        const actions: ActionReference[] = this._currentGameState?.actions ?? [];
        const hasPalaceMapComponent: boolean = (this._currentGameState?.text ?? [])
            .some(line => line.includes("<palace-map"));

        const nonMapInternalActions: ActionReference[] = actions.filter(action => {
            if (action.alias.startsWith("map-go:")) {
                return false;
            }

            // Keep "close-map" as a fallback when the modal failed to render.
            if (action.alias === "close-map" && !hasPalaceMapComponent) {
                return true;
            }

            return action.alias !== "close-map";
        });

        if (this._currentGameState?.roomAlias === "intro" && !this._isIntroTextComplete) {
            return nonMapInternalActions.filter(action => action.alias !== "continue");
        }

        return nonMapInternalActions;
    }

    /**
     * Render an action button for a given action reference
     *
     * @returns HTML element of the action button
     */
    private renderActionButton(button: ActionReference): HTMLElement {
        const element: HTMLElement = html`
            <a class="button ${this._selectedActionButton === button ? "active" : ""}">
                ${button.name}
            </a>
        `;

        element.addEventListener("click", () => void this.handleClickAction(button));

        return element;
    }

    /**
     * Render a game object button for a given game object reference
     *
     * @returns HTML element of the game object button
     */
    private renderGameObjectButton(button: GameObjectReference): HTMLElement {
        const element: HTMLElement = html`
            <a class="button ${this._selectedGameObjectButtons.has(button) ? "active" : ""}">
                ${button.name}
            </a>
        `;

        element.addEventListener("click", () => void this.handleClickGameObject(button));

        return element;
    }

    /**
     * Handle the click on an action button
     *
     * @param button Action button that was clicked
     */
    private async handleClickAction(button: ActionReference): Promise<void> {
        // If this actions needs a game object, show the available game objects.
        if (button.needsObject) {
            this._selectedActionButton = button;
            this._selectedGameObjectButtons.clear();

            this.render();

            return;
        }

        // Otherwise, execute the action and update the game state.
        const state: GameState | undefined = await this._gameRouteService.executeAction(button.alias);

        if (state === undefined) {
            return;
        }

        this.updateGameState(state);
    }

    /**
     * Handle the click on a game object button
     *
     * @param button Game object button that was clicked
     */
    private async handleClickGameObject(button: GameObjectReference): Promise<void> {
        // If no action button was clicked, do not try to handle this click.
        if (!this._selectedActionButton) {
            return;
        }

        // Add the game object to list of selected game objects
        this._selectedGameObjectButtons.add(button);

        // Try to execute the action with all game objects on the list
        const state: GameState | undefined = await this._gameRouteService.executeAction(
            this._selectedActionButton.alias,
            [...this._selectedGameObjectButtons].map(e => e.alias)
        );

        // If 2 more game objects where on the list, clear it.
        if (this._selectedGameObjectButtons.size >= 2) {
            this._selectedActionButton = undefined;
            this._selectedGameObjectButtons.clear();
        }

        // Refresh the web component
        this.render();

        // If no state was returned, exit silently. This can happen when an action needs more than 1 game object.
        if (state === undefined) {
            return;
        }

        // Otherwise, update the game state.
        this.updateGameState(state);
    }

    /**
     * Handle navigation actions dispatched by the palace map modal.
     *
     * @param event Custom event carrying the action alias.
     */
    private async handlePalaceMapAction(event: PalaceMapActionEvent): Promise<void> {
        const alias: string = event.detail.alias;

        if (!alias) {
            return;
        }

        const state: GameState | undefined = await this._gameRouteService.executeAction(alias);

        if (state === undefined) {
            return;
        }

        this.updateGameState(state);
    }

    /**
     * Handle using an inventory item from the modal.
     *
     * @param event Inventory use event.
     */
    private async handleInventoryUse(event: InventoryUseEvent): Promise<void> {
        const alias: string = event.detail.alias;

        if (!alias) {
            return;
        }

        const state: GameState | undefined = await this._gameRouteService.executeAction("examine", [alias]);

        if (state === undefined) {
            return;
        }

        this.updateGameState(state);
    }

    /**
     * Execute an accuse action for a selected character.
     *
     * @param alias Character alias to accuse.
     */
    private async executeAccuse(alias: string): Promise<void> {
        const state: GameState | undefined = await this._gameRouteService.executeAction("accuse", [alias]);

        if (state === undefined) {
            return;
        }

        this.updateGameState(state);
    }

    /**
     * Get object buttons that should be shown for the currently selected action.
     *
     * @returns Filtered list of game objects.
     */
    private getVisibleObjectsForSelectedAction(): GameObjectReference[] {
        const objects: GameObjectReference[] = this._currentGameState?.objects ?? [];
        const actionAlias: string | undefined = this._selectedActionButton?.alias;

        if (!actionAlias) {
            return objects;
        }

        if (actionAlias === "talk") {
            return objects.filter(object => characterObjectAliases.has(object.alias));
        }

        if (actionAlias === "examine" || actionAlias === "take-item") {
            return objects.filter(object => !characterObjectAliases.has(object.alias));
        }

        if (actionAlias === "show-evidence") {
            return objects.filter(object => showEvidenceObjectAliases.has(object.alias));
        }

        if (actionAlias === "compare") {
            return objects.filter(object => compareObjectAliases.has(object.alias));
        }

        return objects;
    }
}

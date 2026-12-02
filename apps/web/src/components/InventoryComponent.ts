import { GameObjectReference } from "@shared/types";
import { css, htmlArray } from "../helpers/webComponents";

function isGameObjectReference(item: unknown): item is GameObjectReference {
    if (typeof item !== "object" || item === null) {
        return false;
    }

    const candidate: Record<string, unknown> = item as Record<string, unknown>;

    return typeof candidate.alias === "string" && typeof candidate.name === "string";
}

/** CSS affecting the {@link InventoryComponent}. */
const styles: string = css`
    :host {
        position: fixed;
        top: 10px;
        left: 10px;
        z-index: 100;
        pointer-events: auto;
    }

    .button {
        background-color: #7f6ed7;
        border: 1px solid #332c57;
        padding: 5px 10px;
        gap: 8px;
        text-transform: uppercase;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        user-select: none;
    }

    .icon {
        width: 14px;
        height: 12px;
        border: 2px solid #e7dcff;
        border-radius: 2px;
        position: relative;
        box-sizing: border-box;
    }

    .icon::before {
        content: "";
        position: absolute;
        top: -5px;
        left: 2px;
        width: 6px;
        height: 4px;
        border: 2px solid #e7dcff;
        border-bottom: 0;
        border-radius: 2px 2px 0 0;
        box-sizing: border-box;
    }

    .button.active,
    .button:hover {
        background-color: #332c57;
    }

    .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(10, 7, 20, 0.78);
        display: grid;
        place-items: center;
        padding: 16px;
        z-index: 1;
    }

    .modal {
        width: min(600px, 100%);
        max-height: min(80vh, 700px);
        overflow: auto;
        background: #f4ecd5;
        border: 2px solid #4f3a18;
        border-radius: 14px;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
        color: #211506;
        padding: 16px;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 12px;
    }

    .title {
        font-size: 1.1rem;
        letter-spacing: 0.03em;
    }

    .close {
        border: 1px solid #4f3a18;
        background: #d8c7a2;
        color: #211506;
        cursor: pointer;
        padding: 6px 10px;
        text-transform: uppercase;
    }

    .empty {
        margin: 6px 0 2px;
    }

    .item-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 10px;
    }

    .item {
        border: 1px solid #8b6f40;
        border-radius: 10px;
        background: #efe2c4;
        padding: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
    }

    .item-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
    }

    .thumb-wrap {
        width: 44px;
        height: 44px;
        border: 1px solid #8b6f40;
        border-radius: 8px;
        background: #d8c7a2;
        display: grid;
        place-items: center;
        overflow: hidden;
        flex: 0 0 44px;
    }

    .item-thumb {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .item-thumb.hidden {
        display: none;
    }

    .thumb-fallback {
        font-size: 0.7rem;
        color: #3c2b13;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        text-align: center;
        padding: 2px;
        line-height: 1.2;
    }

    .item-name {
        font-size: 0.95rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .use-button {
        border: 1px solid #4f3a18;
        background: #7b5a2e;
        color: #fff7e3;
        cursor: pointer;
        padding: 6px 10px;
        text-transform: uppercase;
        white-space: nowrap;
    }
`;

/**
 * Inventory entry component that renders the inventory button and modal.
 */
export class InventoryComponent extends HTMLElement {
    /** Fallback image paths for existing item artwork in the current project. */
    private static readonly ExistingItemImagePaths: Record<string, string> = {
        testament: "/assets/img/rooms/testamentItem.png",
        cup: "/assets/img/rooms/cupItemClosed.png",
    };

    /** Whether the inventory modal is currently open. */
    private _isOpen: boolean = false;

    /**
     * The "constructor" of a Web Component.
     */
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    /**
     * Cleanup listeners.
     */
    public disconnectedCallback(): void {
        // No-op.
    }

    /**
     * Render the inventory entry and modal.
     */
    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const inventory: GameObjectReference[] = this.parseInventory();
        const elements: HTMLElement[] = htmlArray`
            <style>${styles}</style>
            <a class="button ${this._isOpen ? "active" : ""}" id="inventory-button">
                <span class="icon" aria-hidden="true"></span>
                <span>Inventory</span>
            </a>
            ${this._isOpen ? this.renderModal(inventory) : ""}
        `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.firstChild.remove();
        }

        this.shadowRoot.append(...elements);
        this.shadowRoot.querySelector("#inventory-button")?.addEventListener("click", () => {
            this._isOpen = !this._isOpen;
            this.render();
        });

        this.shadowRoot.querySelector(".close")?.addEventListener("click", () => {
            this._isOpen = false;
            this.render();
        });

        this.shadowRoot.querySelector(".backdrop")?.addEventListener("click", event => {
            if (event.target instanceof HTMLElement && event.target.classList.contains("backdrop")) {
                this._isOpen = false;
                this.render();
            }
        });

        this.shadowRoot.querySelectorAll<HTMLButtonElement>(".use-button").forEach(button => {
            button.addEventListener("click", () => {
                this.dispatchEvent(new CustomEvent("inventory-use", {
                    bubbles: true,
                    composed: true,
                    detail: { alias: button.dataset.alias ?? "" },
                }));
                this._isOpen = false;
                this.render();
            });
        });

        this.shadowRoot.querySelectorAll<HTMLImageElement>(".item-thumb").forEach(image => {
            image.addEventListener("error", () => {
                image.classList.add("hidden");
            });
        });
    }

    /**
     * Parse inventory from `data-items`.
     *
     * @returns Parsed inventory list.
     */
    private parseInventory(): GameObjectReference[] {
        const encodedData: string | null = this.getAttribute("data-items");

        if (!encodedData) {
            return [];
        }

        try {
            const parsedData: unknown = JSON.parse(decodeURIComponent(encodedData));

            if (!Array.isArray(parsedData)) {
                return [];
            }

            return parsedData.filter(isGameObjectReference);
        }
        catch {
            return [];
        }
    }

    /**
     * Render modal HTML for current inventory.
     *
     * @param inventory Inventory items.
     *
     * @returns Raw modal HTML.
     */
    private renderModal(inventory: GameObjectReference[]): string {
        return `
            <div class="backdrop">
                <div class="modal" role="dialog" aria-modal="true" aria-label="Inventory">
                    <div class="header">
                        <strong class="title">Inventory</strong>
                        <button class="close" type="button">Close</button>
                    </div>
                    ${inventory.length === 0
                        ? "<p class=\"empty\">Your inventory is empty.</p>"
                        : `<ul class="item-list">${inventory.map(item => this.renderItem(item)).join("")}</ul>`
                    }
                </div>
            </div>
        `;
    }

    /**
     * Render one inventory item row.
     *
     * @param item Item to render.
     *
     * @returns Raw item HTML.
     */
    private renderItem(item: GameObjectReference): string {
        const itemImageUrl: string = this.getItemImageUrl(item.alias);

        return `
            <li class="item">
                <div class="item-left">
                    <div class="thumb-wrap">
                        <img class="item-thumb" src="${itemImageUrl}" alt="${item.name}" />
                        <span class="thumb-fallback">${item.name}</span>
                    </div>
                    <span class="item-name">${item.name}</span>
                </div>
                <button class="use-button" type="button" data-alias="${item.alias}">Use</button>
            </li>
        `;
    }

    /**
     * Build the inventory image URL for a given item alias.
     *
     * @param itemAlias Item alias.
     *
     * @returns Public image URL.
     */
    private getItemImageUrl(itemAlias: string): string {
        const existingPath: string | undefined = InventoryComponent.ExistingItemImagePaths[itemAlias];

        if (existingPath) {
            return existingPath;
        }

        return `/assets/img/items/${itemAlias}.png`;
    }
}

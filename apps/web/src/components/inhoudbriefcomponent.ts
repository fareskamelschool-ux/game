import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: grid;
        place-items: center;
        pointer-events: auto;
    }

    .backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
    }

    .modal {
        position: relative;
        max-height: 90vh;
        padding: 16px;
        border-radius: 10px;
        background: #f4ede1;
    }

    .close-button {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 34px;
        height: 34px;
        border-radius: 6px;
        background: #fff8eb;
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
    }

    img {
        width: 1000px;
        height: auto;
        display: block;
        margin: 0 auto;
        image-rendering: pixelated;
    }
`;

/**
 * Modal component that displays the letter contents.
 */
export class InhoudBriefComponent extends HTMLElement {
    /**
     * Render the modal and wire close handlers.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <div class="backdrop"></div>
            <div class="modal">
                <button class="close-button" type="button" aria-label="Sluiten">×</button>
                <img src="/assets/img/rooms/Engelsebrief.png" alt="Inhoud van de brief" />
            </div>
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);

        const closeButton: HTMLButtonElement | null = root.querySelector(".close-button");
        const backdrop: HTMLDivElement | null = root.querySelector(".backdrop");

        closeButton?.addEventListener("click", () => this.closeModal());
        backdrop?.addEventListener("click", () => this.closeModal());
    }

    /**
     * Close the modal and notify parent components.
     */
    private closeModal(): void {
        this.dispatchEvent(new CustomEvent("brief-modal-closed", {
            bubbles: true,
            composed: true,
        }));

        this.remove();
    }
}

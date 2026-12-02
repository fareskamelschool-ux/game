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
        width: min(750px, 67.5vw);
        height: auto;
        display: block;
        margin: 0 auto;
        image-rendering: pixelated;
    }
`;

/**
 * Modal component that displays the poison analysis result image.
 */
export class PoisenSultanComponent extends HTMLElement {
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
                <img src="/assets/img/rooms/PoisenSultan.png" alt="Poison analysis" />
            </div>
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);

        const closeButton: HTMLButtonElement | null = root.querySelector(".close-button");
        const backdrop: HTMLDivElement | null = root.querySelector(".backdrop");

        closeButton?.addEventListener("click", () => this.remove());
        backdrop?.addEventListener("click", () => this.remove());
    }
}

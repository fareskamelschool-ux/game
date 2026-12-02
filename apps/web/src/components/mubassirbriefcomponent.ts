import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        display: flex;
        justify-content: flex-end;
        align-items: flex-end;
        pointer-events: none;
        padding-right: 42px;
        padding-bottom: 20px;
        box-sizing: border-box;
    }

    img {
        width: auto;
        height: 35%;
        image-rendering: pixelated;
    }
`;

/**
 * Overlay sprite component for the brief on the Mubaşir desk.
 */
export class MubassirBriefComponent extends HTMLElement {
    /**
     * Render the brief sprite inside shadow DOM.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img src="/assets/img/rooms/brief.png" alt="Brief" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

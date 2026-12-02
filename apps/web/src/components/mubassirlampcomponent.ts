import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        display: flex;
        justify-content: flex-end;
        align-items: flex-start;
        pointer-events: none;
        padding-right: 42px;
        padding-top: 50px;
        box-sizing: border-box;
    }

    img {
        width: auto;
        height: 35%;
        image-rendering: pixelated;
    }

    :host([data-on="true"]) img {
        filter: brightness(1.35) drop-shadow(0 0 12px rgba(255, 225, 120, 0.9));
    }

    :host([data-on="true"])::before {
        content: "";
        position: absolute;
        right: 24px;
        top: 18px;
        width: 180px;
        height: 180px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255, 240, 168, 0.45) 0%, rgba(255, 240, 168, 0) 70%);
    }
`;

/**
 * Overlay sprite component for the Mubaşir room lamp.
 */
export class MubassirLampComponent extends HTMLElement {
    /**
     * Render the lamp sprite inside shadow DOM.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const isOn: boolean = this.getAttribute("data-on") === "true";
        const imageSource: string = isOn ? "/assets/img/rooms/lampaan.png" : "/assets/img/rooms/lampuit.png";
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img src="${imageSource}" alt="Lamp" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
    }

    .testament {
        position: absolute;
        top: 40%;
        left: 48%;
        width: 6%;
        transform: translate(-50%, -50%);
        image-rendering: pixelated;
    }
`;

export class SultanTestamentComponent extends HTMLElement {
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img class="testament" src="/assets/img/rooms/testamentItem.png" alt="Testament" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
    }

    .cup {
        position: absolute;
        top: 45%;
        left: 79%;
        width: 8%;
        transform: translate(-50%, -50%);
        image-rendering: pixelated;
    }
`;

export class SultanCupComponent extends HTMLElement {
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img class="cup" src="/assets/img/rooms/cupItemOpen.png" alt="Medicinale beker" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

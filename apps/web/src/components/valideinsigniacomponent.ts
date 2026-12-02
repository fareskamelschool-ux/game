import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
    }

    .insignia {
        position: absolute;
        top: 66%;
        left: 34%;
        width: 8%;
        transform: translate(-50%, -50%);
        image-rendering: pixelated;
    }
`;

export class ValideInsigniaComponent extends HTMLElement {
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img class="insignia" src="/assets/img/rooms/insigneItem.png" alt="Military insignia" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

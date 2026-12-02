import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
    }

    .diary {
        position: absolute;
        top: 58%;
        left: 90%;
        width: 14%;
        transform: translate(-50%, -50%);
        image-rendering: pixelated;
    }
`;

export class ValideDiaryComponent extends HTMLElement {
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img class="diary" src="/assets/img/rooms/diaryItem.png" alt="Personal diary" />
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

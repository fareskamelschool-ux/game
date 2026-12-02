import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        display: block;
        width: 100%;
    }

    .wrap {
        position: relative;
        width: 100%;
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        image-rendering: pixelated;
        display: block;
    }

    .general {
        position: absolute;
        right: 22%;
        bottom: 4%;
        width: clamp(190px, 28vw, 380px);
        height: auto;
        object-fit: contain;
        image-rendering: auto;
        pointer-events: none;
    }

    .overlay {
        position: absolute;
        left: 50%;
        bottom: 20px;
        transform: translateX(-50%);
        width: min(90%, 780px);
        pointer-events: none;
    }

    .panel {
        background: rgba(0, 0, 0, 0.72);
        border-radius: 12px;
        padding: 14px 16px;
        max-height: 42vh;
        overflow: auto;
    }
`;

/**
 * Room component for rendering the Janissary Barracks image with a typewriter text overlay.
 */
export class JanissaryBarracksComponent extends HTMLElement {
    /**
     * The "constructor" of a Web Component.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const encodedText: string = this.getAttribute("data-text") ?? "";

        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <div class="wrap">
                <img src="/assets/img/rooms/JanisarryBarracks.png" alt="Janissary barracks" />
                <img class="general" src="/assets/img/rooms/JanisarryGeneral.png" alt="Janissary General" />
                <div class="overlay">
                    <div class="panel">
                        <typewriter-text data-text="${encodedText}" speed="30"></typewriter-text>
                    </div>
                </div>
            </div>
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

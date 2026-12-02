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

    .ring-image {
        position: absolute;
        right: 11%;
        bottom: 10%;
        width: min(26%, 170px);
        height: auto;
        image-rendering: auto;
        filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.55));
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
        background: rgba(0, 0, 0, 0.7);
        border-radius: 12px;
        padding: 14px 16px;
        max-height: 42vh;
        overflow: auto;
    }
`;

/**
 * Room component for rendering the Kadi room image and text overlay.
 */
export class RoomKadiComponent extends HTMLElement {
    /**
     * The "constructor" of a Web Component.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const hasRing: boolean = this.getAttribute("data-has-ring") === "true";
        const encodedText: string = this.getAttribute("data-text") ?? "";
        const decodedText: string = this.decodeText(encodedText);
        const textForTypewriter: string = this.removeImageMarkup(decodedText);
        const encodedTypewriterText: string = encodeURIComponent(textForTypewriter);

        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <div class="wrap">
                <img src="/assets/img/rooms/RoomKadi.png" alt="Kadi room" />
                ${hasRing
                    ? "<img class=\"ring-image\" src=\"/assets/img/rooms/kadi-efendi-ring.png\" alt=\"Kadi Efendi's Ring\" />"
                    : `
                        <div class="overlay">
                            <div class="panel">
                                <typewriter-text data-text="${encodedTypewriterText}" speed="30"></typewriter-text>
                            </div>
                        </div>
                    `}
            </div>
        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }

    /**
     * Decode URI encoded room text.
     *
     * @param encodedText Encoded text payload.
     *
     * @returns Decoded text.
     */
    private decodeText(encodedText: string): string {
        try {
            return decodeURIComponent(encodedText);
        }
        catch {
            return encodedText;
        }
    }

    /**
     * Remove inline image tags from typewriter input text.
     *
     * @param text Room text payload.
     *
     * @returns Text without inline image markup.
     */
    private removeImageMarkup(text: string): string {
        return text.replace(/<img[^>]*>/g, "");
    }
}

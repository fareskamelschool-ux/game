import { css, htmlArray } from "../helpers/webComponents";

const styles: string = css`
    :host {
        display: block;
    }

    .line {
        color: #fff;
        line-height: 1.6;
        white-space: pre-line;
        font-family: "Onesize";
        font-size: 22px;
    }

    .cursor {
        display: inline-block;
        margin-left: 2px;
        animation: blink 0.7s step-end infinite;
    }

    @keyframes blink {
        50% { opacity: 0; }
    }
`;

/**
 * Typewriter-style text renderer with optional typing audio.
 */
export class TypewriterTextComponent extends HTMLElement {
    /** Timer identifier for the typing loop. */
    private _timer?: number;
    /** Tracks whether text has already been typed once. */
    private _typed: boolean = false;
    /** Cached looping audio instance used while typing. */
    private _typingAudio?: HTMLAudioElement;

    /**
     * Initialize and start the typing animation when connected.
     */
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        this.start();
    }

    /**
     * Clear active resources when the component disconnects.
     */
    public disconnectedCallback(): void {
        if (this._timer) {
            window.clearTimeout(this._timer);
        }

        this.stopTypingAudio();
    }

    /**
     * Render the text and cursor container.
     */
    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const elements: HTMLElement[] = htmlArray`
            <style>${styles}</style>
            <div class="line">
                <span id="text"></span>
                <span id="cursor" class="cursor">|</span>
            </div>
        `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.firstChild.remove();
        }

        this.shadowRoot.append(...elements);
    }

    /**
     * Start the typing process from element attributes.
     */
    private start(): void {
        if (!this.shadowRoot) {
            return;
        }

        const target: HTMLElement | null = this.shadowRoot.getElementById("text");
        const cursor: HTMLElement | null = this.shadowRoot.getElementById("cursor");

        if (!target) {
            return;
        }

        const encoded: string = this.getAttribute("data-text") ?? "";
        const fullText: string = this.decode(encoded);
        const instant: boolean = this.getAttribute("instant") === "true";

        if (instant) {
            target.textContent = fullText;

            if (cursor) {
                cursor.style.display = "none";
            }

            this.stopTypingAudio();
            this.dispatchEvent(new CustomEvent("typewriter-finished", {
                bubbles: true,
                composed: true,
            }));

            return;
        }

        // Als de component opnieuw connected (rerender), zet tekst meteen neer
        if (this._typed) {
            target.textContent = fullText;

            if (cursor) {
                cursor.style.display = "none";
            }

            this.stopTypingAudio();

            return;
        }

        this._typed = true;
        target.textContent = "";

        const speed: number = Number(this.getAttribute("speed") ?? "28");
        let i: number = 0;

        const tick: () => void = () => {
            if (!target.isConnected) {
                this.stopTypingAudio();

                return;
            }

            if (i < fullText.length) {
                this.playTypingAudio();
                target.textContent = (target.textContent ?? "") + fullText.charAt(i);
                i++;

                // ✅ Auto-scroll mee tijdens typen
                this.scrollParentToBottom();

                this._timer = window.setTimeout(tick, speed);
            }
            else {
                this.scrollParentToBottom();
                this.stopTypingAudio();

                if (cursor) {
                    cursor.style.display = "none";
                }

                this.dispatchEvent(new CustomEvent("typewriter-finished", {
                    bubbles: true,
                    composed: true,
                }));
            }
        };

        tick();
    }

    /**
     * Keep the nearest scrollable container at the bottom while typing.
     */
    private scrollParentToBottom(): void {
        // Zoek scroll-container (.panel in intro-video)
        const panel: HTMLElement | null = (this as HTMLElement).closest(".panel");

        if (panel) {
            panel.scrollTop = panel.scrollHeight;

            return;
        }

        // fallback: zoek eerste scrollbare parent
        let el: HTMLElement | null = this.parentElement;

        while (el) {
            const style: CSSStyleDeclaration = window.getComputedStyle(el);
            const overflowY: string = style.overflowY;

            if (overflowY === "auto" || overflowY === "scroll") {
                el.scrollTop = el.scrollHeight;
                break;
            }

            el = el.parentElement;
        }
    }

    /**
     * Decode URI encoded text payload.
     *
     * @param value Encoded string value.
     *
     * @returns Decoded value or original string when decoding fails.
     */
    private decode(value: string): string {
        try {
            return decodeURIComponent(value);
        }
        catch {
            return value;
        }
    }

    /**
     * Play the configured typing sound while text is being animated.
     */
    private playTypingAudio(): void {
        const soundSrc: string | null = this.getAttribute("sound-src");

        if (!soundSrc) {
            return;
        }

        if (!this._typingAudio) {
            this._typingAudio = new Audio(soundSrc);
            this._typingAudio.loop = true;

            const volumeAttr: string | null = this.getAttribute("sound-volume");
            const volume: number = Number(volumeAttr ?? "0.25");
            this._typingAudio.volume = Number.isFinite(volume) ? Math.min(Math.max(volume, 0), 1) : 0.25;
        }

        if (this._typingAudio.paused) {
            void this._typingAudio.play().catch(() => undefined);
        }
    }

    /**
     * Stop the typing sound when animation ends.
     */
    private stopTypingAudio(): void {
        if (!this._typingAudio) {
            return;
        }

        this._typingAudio.pause();
        this._typingAudio.currentTime = 0;
    }
}

// ✅ Voorkom crash bij hot-reload / dubbele import
if (!customElements.get("typewriter-text")) {
    customElements.define("typewriter-text", TypewriterTextComponent);
}

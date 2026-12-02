import { css, htmlArray } from "../helpers/webComponents";

const styles: string = css`
  :host {
    display: block;
    width: 100%;
  }

  .wrap {
    position: relative;
    width: 100%;
    max-width: 1000px;
    margin: 0 auto;
    border-radius: 12px;
    overflow: hidden;
  }

  video {
    width: 100%;
    display: block;
    filter: brightness(0.45);
  }

  .overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 20px;
  }

  .panel {
    width: 100%;
    max-width: 820px;
    max-height: 45%;
    overflow: auto;
    background: rgba(0,0,0,0.65);
    border-radius: 12px;
    padding: 18px;
    font-family: serif;
    font-size: 20px; /* 👈 groter (pas aan als je wilt) */
  }

  .hint {
    margin-top: 14px;
    color: #ccc;
    text-align: center;
    text-transform: uppercase;
    font-size: 13px;
    opacity: 0.85;
  }

  .skip-button {
    margin-top: 12px;
    padding: 8px 12px;
    border: 1px solid #c9c0a3;
    border-radius: 6px;
    background: #2d2718;
    color: #f5e7b8;
    font-family: "Onesize", serif;
    text-transform: uppercase;
    cursor: pointer;
  }

  .skip-button:hover {
    background: #463b23;
  }
`;

/**
 * Intro video component with an overlayed typewriter text panel.
 */
export class IntroVideoComponent extends HTMLElement {
    /**
     * Attach shadow DOM and render initial content.
     */
    private _skipRequested: boolean = false;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    /**
     * Render video, overlay panel and typewriter component.
     */
    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const text: string =
`It is deep into the night at the Topkapi Palace.

The torches burn low.
The corridors whisper.

The Sultan is dead.

The court physicians speak of age.
Of weakness.
Of a natural passing.

And yet...

The gates have been sealed.
No one may leave.
No one may enter.

You have been summoned.

As the Mubaşir — investigator of the court —
it is now your duty to uncover the truth.

Was this truly a natural death?

Or does treachery hide beneath the silence of the palace?

Listen carefully.
Observe closely.

The fate of the Empire now rests in your hands.

Press enter to continue the story`;

        const encoded: string = encodeURIComponent(text);
        const isTextComplete: boolean = this.getAttribute("text-complete") === "true";
        const instant: boolean = isTextComplete || this._skipRequested;
        const instantAttribute: string = instant ? "instant=\"true\"" : "";
        const skipButtonMarkup: string = instant
            ? ""
            : "<button class=\"skip-button\" type=\"button\">Skip</button>";

        const elements: HTMLElement[] = htmlArray`
      <style>${styles}</style>

      <div class="wrap">
        <video autoplay muted loop playsinline>
          <source src="/assets/videos/intro.mp4" type="video/mp4">
        </video>

        <div class="overlay">
          <div class="panel">
            <typewriter-text
              data-text="${encoded}"
              ${instantAttribute}
              speed="50"
              sound-src="/assets/sounds/TypeWriter.mp3"
              sound-volume="0.25"
            ></typewriter-text>
            ${skipButtonMarkup}
            <div class="hint"></div>
          </div>
        </div>
      </div>
    `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.firstChild.remove();
        }

        this.shadowRoot.append(...elements);

        const typewriter: Element | null = this.shadowRoot.querySelector("typewriter-text");

        typewriter?.addEventListener("typewriter-finished", () => {
            this.dispatchEvent(new CustomEvent("intro-text-complete", {
                bubbles: true,
                composed: true,
            }));
        });

        const skipButton: HTMLButtonElement | null = this.shadowRoot.querySelector(".skip-button");

        skipButton?.addEventListener("click", () => {
            this._skipRequested = true;
            this.render();

            this.dispatchEvent(new CustomEvent("intro-text-complete", {
                bubbles: true,
                composed: true,
            }));
        });
    }
}

if (!customElements.get("intro-video")) {
    customElements.define("intro-video", IntroVideoComponent);
}

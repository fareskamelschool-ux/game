import { css, htmlArray } from "@web/helpers/webComponents";
import "./mubassirbriefcomponent";
import "./mubassirlampcomponent";

const styles: string = css`
    :host {
        position: absolute;
        inset: 0;
        display: flex;
        justify-content: flex-start; 
        align-items: center;         
        pointer-events: none;
        padding-left: 24px;          
    }

    img {
        width: auto;
        height: 80%;
        image-rendering: pixelated;
    }
`;

/**
 * Visual component that renders the Mubaşir character sprite overlay.
 */
export class MubassirComponent extends HTMLElement {
    /**
     * Render sprite markup in the component shadow root.
     */
    public connectedCallback(): void {
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });
        const elements: HTMLElement[] = htmlArray`
            <style>
                ${styles}
            </style>
            <img src="/assets/img/rooms/Mubassirspeler.png" alt="Mubassir character" />
            <mubassir-brief></mubassir-brief>
            <mubassir-lamp></mubassir-lamp>

        `;

        while (root.firstChild) {
            root.firstChild.remove();
        }

        root.append(...elements);
    }
}

import { css, htmlArray } from "@web/helpers/webComponents";

const styles: string = css`
    :host {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: grid;
        place-items: center;
        pointer-events: auto;
    }

    .backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
    }

    .modal {
        position: relative;
        max-height: 90vh;
        padding: 16px;
        border-radius: 10px;
        background: #f4ede1;
    }

    .close-button {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 34px;
        height: 34px;
        border-radius: 6px;
        background: #fff8eb;
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
    }

    img {
        width: min(750px, 67.5vw);
        height: auto;
        display: block;
        margin: 0 auto;
        image-rendering: pixelated;
    }
`;

/**
 * Modal component that displays the Hofarts brief image.
 */
export class HofartsBriefComponent extends HTMLElement {
    /**
     * Render the modal and wire close handlers.
     */
    public connectedCallback(): void {
        // Gebruik bestaande shadowRoot of maak een nieuwe aan (?? = als links null is, gebruik rechts)
        const root: ShadowRoot = this.shadowRoot ?? this.attachShadow({ mode: "open" });

        // Bouw de HTML op met stijlen, backdrop en modal
        const elements: HTMLElement[] = htmlArray`
        <style>
            ${styles} // laad de CSS stijlen in
        </style>
        <div class="backdrop"></div> // donkere achtergrond achter de modal
        <div class="modal">
            <button class="close-button" type="button" aria-label="Sluiten">×</button> // sluitknop
            <img src="/assets/img/rooms/Hofartsbrief.png" alt="Hofarts logbook" /> // afbeelding van het logboek
        </div>
    `;

        // Verwijderd alle oude inhoud zodat er geen dubbele elementen ontstaan
        while (root.firstChild) {
            root.firstChild.remove();
        }

        // Voeg de nieuwe HTML toe aan de root
        root.append(...elements);

        // Zoek de sluitknop en backdrop op in de DOM (| null = kan ook niet bestaan)
        const closeButton: HTMLButtonElement | null = root.querySelector(".close-button");
        const backdrop: HTMLDivElement | null = root.querySelector(".backdrop");

        // Verwijder het component als op de sluitknop of backdrop geklikt wordt
        // ?. = alleen als het element bestaat (anders crash je)
        closeButton?.addEventListener("click", () => this.remove());
        backdrop?.addEventListener("click", () => this.remove());
    }
}

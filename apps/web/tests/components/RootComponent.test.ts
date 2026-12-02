/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { beforeEach, describe, expect, test, vi } from "vitest";

import { RootComponent } from "@web/components/RootComponent";
import "@web/index";
import { deepQuerySelector } from "../__helpers__/web.helpers";
import { ActionReference, DefaultGameState } from "@shared/types";
import { GameRouteService } from "@web/services/GameRouteService";
import { GameEventService } from "@web/services/GameEventService";
import { Page } from "@web/enums/Page";

beforeEach(() => {
    // Clear and reset all mocks
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("RootComponent", () => {
    test("component should add game-canvas element", () => {
        // Arange
        vi.spyOn(GameRouteService.prototype, "getGameState")
            .mockResolvedValue(<DefaultGameState>{
                type: "default",
                roomName: "Test Room",
                text: ["This is a test!"],
                actions: new Array<ActionReference>(),
            });

        // Act
        const rootComponent: RootComponent = new RootComponent();
        document.body.append(rootComponent);

        // Assert
        const gameCanvas: HTMLElement = deepQuerySelector(document, "game-canvas")!;

        expect(gameCanvas).not.toBeNull();
    });

    test("component should add not-found element", () => {
        // Arrange
        vi.spyOn(GameRouteService.prototype, "getGameState")
            .mockResolvedValue(<DefaultGameState>{
                type: "default",
                roomName: "Test Room",
                text: ["This is a test!"],
                actions: new Array<ActionReference>(),
            });

        const gameEventService: GameEventService = new GameEventService();

        // Act
        const rootComponent: RootComponent = new RootComponent();
        document.body.append(rootComponent);

        gameEventService.switchPage("error" as Page);

        // Assert
        const gameCanvas: HTMLElement = deepQuerySelector(document, "game-notfound")!;

        expect(gameCanvas).not.toBeNull();
    });
});

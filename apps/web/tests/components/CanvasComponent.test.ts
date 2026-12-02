/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { beforeEach, describe, expect, Mock, test, vi } from "vitest";
import { waitFor } from "@testing-library/dom";

import { ActionReference, DefaultGameState } from "@shared/types";
import { CanvasComponent } from "@web/components/CanvasComponent";
import "@web/index";
import { GameRouteService } from "@web/services/GameRouteService";
import { deepQuerySelector } from "../__helpers__/web.helpers";

beforeEach(() => {
    // Clear and reset all mocks
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("CanvasComponent", () => {
    test("component should get state", async () => {
        // Arrange
        const mockGetGameState: Mock = vi.spyOn(GameRouteService.prototype, "getGameState")
            .mockResolvedValue(<DefaultGameState>{
                type: "default",
                roomName: "Test Room",
                text: ["This is a test!"],
                actions: new Array<ActionReference>(),
            });

        // Act
        const canvasComponent: CanvasComponent = new CanvasComponent();
        document.body.append(canvasComponent);

        await waitFor(() => expect(mockGetGameState).toHaveBeenCalled());

        // Assert
        const result1: HTMLElement = deepQuerySelector(document, ".title")!;
        const result2: HTMLElement = deepQuerySelector(document, ".content")!;

        expect(result1.innerHTML).toContain("Test Room");
        expect(result2.innerHTML).toContain("This is a test!");
    });
});

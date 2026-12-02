import { beforeEach, describe, expect, test, vi } from "vitest";

import { DefaultGameState } from "@shared/types";
import { GameRouteService } from "@web/services/GameRouteService";

beforeEach(() => {
    // Clear and reset all mocks
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("GameRouteService", () => {
    test("getGameState should call /game/state", async () => {
        // Arrange
        const gameRouteService: GameRouteService = new GameRouteService();

        fetchMock.mockResponse(request => {
            if (request.url.endsWith("/game/state")) {
                return {
                    status: 200,
                    headers: {
                        "content-length": "1",
                    },
                    body: JSON.stringify(<DefaultGameState>{
                        roomAlias: "test",
                    }),
                };
            }

            throw new Error();
        });

        // Act
        const gameState: DefaultGameState = await gameRouteService.getGameState() as DefaultGameState;

        // Assert
        expect(gameState.roomAlias).toBe("test");
    });
});

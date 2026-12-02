import { beforeEach, describe, expect, test, vi } from "vitest";
import { createTestApp, TestApp, TestResponse } from "./__helpers__/express.helpers";

import { app } from "@api/index";

beforeEach(() => {
    // Clear and reset all mocks
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("Routes", () => {
    test("/ returns welcome text", async () => {
        // Arrange
        const testApp: TestApp = createTestApp(app);

        // Act
        const response: TestResponse = await testApp
            .get("/")
            .send();

        // Assert
        expect(response.status).toBe(200);

        expect(response.text).toBe("Welcome to the API!");
    });
});

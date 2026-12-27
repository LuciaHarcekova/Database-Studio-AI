import { describe, it, expect, afterAll, beforeAll } from "vitest";
import { createTestApp } from "../../helpers/createTestApp.js";
import request from "supertest";

describe("Error API", () => {
    let context: Awaited<ReturnType<typeof createTestApp>>;

    beforeAll(async () => {
        context = await createTestApp();
    });

    afterAll(async () => {
        await context?.cleanup();
    });

    it("returns 404 for an unknown route", async () => {
        const response = await request(context.app)
            .get("/unknown")
            .expect(404);

        expect(response.body).toEqual({
            error: {
                message: "Route not found"
            }
        });
    });

    it("returns 404 for an unsupported route method", async () => {
        await request(context.app)
            .post("/api/databases")
            .expect(404);
    });

    it("returns 404 for the root endpoint", async () => {
        const response = await request(context.app)
            .get("/")
            .expect(404);

        expect(response.body.error.message)
            .toBe("Route not found");
    });

    it("returns a safe error when MongoDB is unavailable", async () => {
        const failingContext = await createTestApp();

        try {
            await failingContext.client
                .db(failingContext.databaseName)
                .dropDatabase();

            await failingContext.connectionManager.disconnect();

            const response = await request(failingContext.app)
                .get("/api/databases")
                .expect(500);

            expect(response.body).toEqual({
                error: {
                    message: "Internal server error"
                }
            });
        } finally {
            await failingContext.cleanup();
        }
    });
});
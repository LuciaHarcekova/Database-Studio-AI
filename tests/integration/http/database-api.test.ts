import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll
} from "vitest";

import request from "supertest";

import {
    createTestApp
} from "../../helpers/createTestApp.js";

describe("Database REST API", () => {
    let context: Awaited<
        ReturnType<typeof createTestApp>
    >;

    beforeAll(async () => {
        context = await createTestApp();
    });

    afterAll(async () => {
        await context?.cleanup();
    });

    it("returns available databases", async () => {
        const response = await request(context.app)
            .get("/api/databases")
            .expect(200);

        expect(response.body.data).toContain(
            context.databaseName
        );
    });

    it("returns collections for a database", async () => {
        const response = await request(context.app)
            .get(`/api/databases/${context.databaseName}/collections`)
            .expect(200);

        expect(response.body.data).toEqual(
            expect.arrayContaining([
                "destinations",
                "users"
            ])
        );

        expect(response.body.data).toHaveLength(2);
    });

    it("returns a JSON response", async () => {
        await request(context.app)
            .get("/api/databases")
            .expect(200)
            .expect("Content-Type", /application\/json/);
    });

    it("returns database names as strings", async () => {
        const response = await request(context.app)
            .get("/api/databases")
            .expect(200);

        expect(Array.isArray(response.body.data))
            .toBe(true);

        expect(
            response.body.data.every(
                (name: unknown) =>
                    typeof name === "string"
            )
        ).toBe(true);
    });
});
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

describe("Health REST API", () => {
    let context: Awaited<
        ReturnType<typeof createTestApp>
    >;

    beforeAll(async () => {
        context = await createTestApp();
    });

    afterAll(async () => {
        await context?.cleanup();
    });

    it("returns server health status", async () => {
        const response = await request(context.app)
            .get("/health")
            .expect(200)
            .expect("Content-Type", /application\/json/);

        expect(response.body).toEqual({
            status: "ok"
        });
    });
});
import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    HttpClient,
    ApiError
} from "../../src/services/http-client";

describe("HttpClient", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("returns parsed JSON", async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    data: ["travel_db"]
                }),
                { status: 200 }
            )
        );

        vi.stubGlobal("fetch", fetchMock);

        const client = new HttpClient();

        const result = await client.get(
            "/api/databases"
        );

        expect(result).toEqual({
            data: ["travel_db"]
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/api/databases",
            {
                method: "GET",
                headers: {
                    Accept: "application/json"
                }
            }
        );
    });

    it("throws ApiError for HTTP failures", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                new Response(null, { status: 404 })
            )
        );

        const client = new HttpClient();

        await expect(
            client.get("/api/databases")
        ).rejects.toBeInstanceOf(ApiError);
    });

    it("preserves HTTP error status", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                new Response(null, { status: 500 })
            )
        );

        const client = new HttpClient();

        await expect(
            client.get("/api/databases")
        ).rejects.toMatchObject({
            status: 500
        });
    });

    it("propagates network errors", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockRejectedValue(
                new TypeError("Failed to fetch")
            )
        );

        const client = new HttpClient();

        await expect(
            client.get("/api/databases")
        ).rejects.toThrow("Failed to fetch");
    });

    it("uses the configured base URL", async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(
                JSON.stringify({ data: [] }),
                { status: 200 }
            )
        );

        vi.stubGlobal("fetch", fetchMock);

        const client = new HttpClient(
            "http://localhost:3000"
        );

        await client.get("/api/databases");

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3000/api/databases",
            expect.any(Object)
        );
    });
});
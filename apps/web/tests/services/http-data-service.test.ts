import {
    describe,
    it,
    expect,
    vi
} from "vitest";

import {
    HttpClient
} from "../../src/services/http-client";

import {
    HttpDataService
} from "../../src/services/http-data-service";

function createService() {
    const client = new HttpClient();

    const get = vi.spyOn(client, "get");

    const service = new HttpDataService(client);

    return { service, get };
}

describe("HttpDataService", () => {
    it("returns database names", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            data: ["admin", "travel_db"]
        });

        expect(
            await service.listDatabases()
        ).toEqual(["admin", "travel_db"]);

        expect(get).toHaveBeenCalledWith(
            "/api/databases"
        );
    });

    it("returns collection names", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            data: ["destinations", "users"]
        });

        expect(
            await service.listCollections("travel_db")
        ).toEqual(["destinations", "users"]);

        expect(get).toHaveBeenCalledWith(
            "/api/databases/travel_db/collections"
        );
    });

    it("extracts documents from paginated responses", async () => {
        const { service, get } = createService();

        const documents = [
            {
                _id: "123",
                city: "Dublin"
            }
        ];

        get.mockResolvedValue({
            data: {
                documents,
                totalDocuments: 1,
                totalPages: 1
            }
        });

        expect(
            await service.findDocuments(
                "travel_db",
                "destinations"
            )
        ).toEqual(documents);

        expect(get).toHaveBeenCalledWith(
            "/api/databases/travel_db" +
            "/collections/destinations/documents" +
            "?page=1&pageSize=20"
        );
    });

    it("encodes collection names", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            data: {
                documents: []
            }
        });

        await service.findDocuments(
            "travel_db",
            "travel destinations"
        );

        expect(get).toHaveBeenCalledWith(
            "/api/databases/travel_db" +
            "/collections/travel%20destinations/documents" +
            "?page=1&pageSize=20"
        );
    });

    it("rejects malformed database responses", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            data: [123, true]
        });

        await expect(
            service.listDatabases()
        ).rejects.toThrow(
            "Invalid database response"
        );
    });

    it("rejects missing response envelopes", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            databases: []
        });

        await expect(
            service.listDatabases()
        ).rejects.toThrow(
            "Invalid API response"
        );
    });

    it("rejects invalid document responses", async () => {
        const { service, get } = createService();

        get.mockResolvedValue({
            data: {
                documents: [
                    { city: "Dublin" }
                ]
            }
        });

        await expect(
            service.findDocuments(
                "travel_db",
                "destinations"
            )
        ).rejects.toThrow(
            "Invalid document response"
        );
    });

    it("propagates HTTP client failures", async () => {
        const { service, get } = createService();

        get.mockRejectedValue(
            new Error("Connection failed")
        );

        await expect(
            service.listDatabases()
        ).rejects.toThrow(
            "Connection failed"
        );
    });
});
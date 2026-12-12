import { describe, it, expect, vi } from "vitest";
import type { MongoClient } from "mongodb";

import { DocumentService } from
    "../../src/services/document-service.js";

import type { Destination } from
    "../../src/types/destination.js";

describe("DocumentService safety", () => {
    it("should reject an empty delete filter", async () => {
        const db = vi.fn();

        const client = {
            db
        } as unknown as MongoClient;

        const service = new DocumentService(client);

        await expect(
            service.deleteDocument<Destination>(
                "travel_db",
                "destinations",
                {}
            )
        ).rejects.toThrow();

        expect(db).not.toHaveBeenCalled();
    });

    it ("error on update document with empty filter", async () => {
        const db = vi.fn();

        const client = {
            db
        } as unknown as MongoClient;

        const service = new DocumentService(client);

        await expect (
            service.updateDocument<Destination>(
                "travel_db",
                "destinations",
                {},
                { $set: { visited: true } }
            )
        ).rejects.toThrow();
        expect(db).not.toHaveBeenCalled();
    });
});
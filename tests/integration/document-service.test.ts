import "dotenv/config";

import { randomUUID } from "node:crypto";

import {
    describe,
    it,
    expect,
    beforeAll,
    beforeEach,
    afterAll
} from "vitest";

import type { MongoClient } from "mongodb";

import { ConnectionManager } from
    "../../src/services/connection-manager.js";

import { DocumentService } from
    "../../src/services/document-service.js";

import type { Destination } from
    "../../src/types/destination.js";

const databaseName =
    `studio_test_${randomUUID().replaceAll("-", "")}`;

const collectionName = "destinations";

let connectionManager: ConnectionManager;
let client: MongoClient | undefined;
let documentService: DocumentService;

beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;

    if (!uri) {
        throw new Error("MONGODB_TEST_URI is required");
    }

    if (uri !== "mongodb://127.0.0.1:27017") {
        throw new Error("Only the local test server is allowed");
    }

    connectionManager = new ConnectionManager({ uri });

    client = await connectionManager.connect();

    documentService = new DocumentService(client);
}, 15000);

const fixtures: Destination[] = [
    {
        city: "Tokyo",
        country: "Japan",
        visited: false
    },
    {
        city: "Paris",
        country: "France",
        visited: true
    },
    {
        city: "Dublin",
        country: "Ireland",
        visited: true
    }
];

// Reset the collection before every test
beforeEach(async () => {
    if (!client) {
        throw new Error("Test client is not connected");
    }

    const collection = client
        .db(databaseName)
        .collection<Destination>(collectionName);

    await collection.deleteMany({});

    await collection.insertMany(
        fixtures.map(document => ({ ...document }))
    );
});

afterAll(async () => {
    try {
        if (client && databaseName.startsWith("studio_test_")) {
            await client.db(databaseName).dropDatabase();
        }
    } finally {
        await connectionManager?.disconnect();
    }
});


describe("DocumentService integration", () => {
    it("should retrieve all destinations", async () => {
        const documents = await documentService
            .findDocuments<Destination>(
                databaseName,
                collectionName
            );

        expect(documents).toHaveLength(3);
    });

    it("should paginate documents", async () => {
        const result = await documentService
            .queryDocuments<Destination>(
                databaseName,
                collectionName,
                {
                    page: 2,
                    pageSize: 2,
                    sort: { city: 1, _id: 1 }
                }
            );

        expect(result.documents).toHaveLength(1);
        expect(result.documents[0]?.city).toBe("Tokyo");
        expect(result.totalDocuments).toBe(3);
        expect(result.totalPages).toBe(2);
        expect(result.hasNextPage).toBe(false);
        expect(result.hasPreviousPage).toBe(true);
    });

    it("should project selected fields", async () => {
        const result = await documentService
            .queryDocuments<Destination>(
                databaseName,
                collectionName,
                {
                    projection: { city: 1, _id: 0 },
                    sort: { city: 1, _id: 1 }
                }
            );

        expect(result.documents).toEqual([
            { city: "Dublin" },
            { city: "Paris" },
            { city: "Tokyo" }
        ]);
    });
});
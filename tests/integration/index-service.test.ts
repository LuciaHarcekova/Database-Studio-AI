import {
    describe,
    it,
    expect,
    beforeAll,
    beforeEach,
    afterAll
} from "vitest";

import "dotenv/config";
import { randomUUID } from "node:crypto";
import type { MongoClient } from "mongodb";

import { IndexService } from "../../src/services/index-service.js";
import { ConnectionManager } from "../../src/services/connection-manager.js";

let connectionManager: ConnectionManager | undefined;
let client: MongoClient | undefined;
let indexService: IndexService;

const databaseName = `studio_test_indexes_${randomUUID()}`;
const collectionName = "destinations";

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

    indexService = new IndexService(client);
}, 15000);

beforeEach(async () => {
    if (!client) {
        throw new Error("Test client is not connected");
    }

    if (!databaseName.startsWith("studio_test_")) {
        throw new Error("Unsafe test database name");
    }

    const db = client.db(databaseName);

    const existing = await db.listCollections({
        name: collectionName
    }).toArray();

    if (existing.length > 0) {
        await db.collection(collectionName).drop();
    }

    await db.collection(collectionName).insertMany([
        {
            city: "Tokyo",
            country: "Japan",
            visited: false
        },
        {
            city: "Paris",
            country: "France",
            visited: true
        }
    ]);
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

describe("IndexService", () => {
    it("should create a single-field index", async () => {
        const name = await indexService.createIndex(
            databaseName,
            collectionName,
            { city: 1 },
            { name: "city_test_index" }
        );

        expect(name).toBe("city_test_index");

        const indexes = await indexService.listIndexes(
            databaseName,
            collectionName
        );

        expect(indexes).toContainEqual(
            expect.objectContaining({
                name: "city_test_index",
                key: { city: 1 }
            })
        );
    });
});
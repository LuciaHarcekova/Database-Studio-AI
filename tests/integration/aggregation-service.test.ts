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

import {
    ConnectionManager
} from "../../src/services/connection-manager.js";

import {
    AggregationService
} from "../../src/services/aggregation-service.js";

const databaseName = `studio_test_aggregation_${randomUUID()}`;
const collectionName = "destinations";

let connectionManager: ConnectionManager;
let client: MongoClient | undefined;
let aggregationService: AggregationService;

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

    aggregationService = new AggregationService(client);
}, 15000);

beforeEach(async () => {
    const collection = client!
        .db(databaseName)
        .collection(collectionName);

    await collection.deleteMany({});

    await collection.insertMany([
        { city: "Tokyo", country: "Japan", visited: false },
        { city: "Dublin", country: "Ireland", visited: true },
        { city: "Cork", country: "Ireland", visited: true },
        { city: "Paris", country: "France", visited: true },
        { city: "Rome", country: "Italy", visited: false }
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

describe("AggregationService", () => {
    it("should filter documents using $match", async () => {
        const result = await aggregationService.executePipeline(
            databaseName,
            collectionName,
            [
                { $match: { visited: true } }
            ]
        );

        expect(result.returnedDocuments).toBe(3);
        expect(result.truncated).toBe(false);

        expect(
            result.documents.every(doc => doc.visited === true)
        ).toBe(true);
    });
});
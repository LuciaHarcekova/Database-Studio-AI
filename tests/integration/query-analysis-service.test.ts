import "dotenv/config";
import { randomUUID } from "node:crypto";

import {
    afterAll,
    beforeAll,
    beforeEach,
    expect,
    it
} from "vitest";

import type { MongoClient } from "mongodb";

import { ConnectionManager } from "../../src/services/connection-manager.js";
import { QueryAnalysisService } from "../../src/services/query-analysis-service.js";
import { IndexService } from "../../src/services/index-service.js";

const databaseName =
    `studio_test_analysis_${randomUUID()}`;

const collectionName = "destinations";

let connectionManager: ConnectionManager;
let client: MongoClient | undefined;
let queryAnalysisService: QueryAnalysisService;
let indexService: IndexService;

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

    queryAnalysisService = new QueryAnalysisService(client);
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

    const documents = Array.from(
        { length: 1000 },
        (_, i) => ({
            city: `City_${i}`,
            country: `Country_${i % 10}`,
            visited: i % 2 === 0,
            population: 10000 + i * 100
        })
    );

    await db.collection(collectionName)
        .insertMany(documents);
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

it("should detect a collection scan", async () => {
    const result =
        await queryAnalysisService.analyzeQuery(
            databaseName,
            collectionName,
            {
                filter: { city: "City_500" }
            }
        );

    expect(result.documentsReturned).toBe(1);

    expect(result.usesCollectionScan).toBe(true);

    expect(result.documentsExamined).toBe(1000);

    expect(result.keysExamined).toBe(0);
});

it("should reduce documents examined using an index", async () => {
    const options = {
        filter: { city: "City_500" }
    };

    const before =
        await queryAnalysisService.analyzeQuery(
            databaseName,
            collectionName,
            options
        );

    expect(before.documentsReturned).toBe(1);
    expect(before.usesCollectionScan).toBe(true);
    expect(before.documentsExamined).toBe(1000);

    const indexName = await indexService.createIndex(
        databaseName,
        collectionName,
        { city: 1 }
    );

    const after =
        await queryAnalysisService.analyzeQuery(
            databaseName,
            collectionName,
            options
        );

    expect(after.documentsReturned).toBe(1);
    expect(after.usesIndex).toBe(true);
    expect(after.usesCollectionScan).toBe(false);

    expect(after.indexesUsed).toContain(indexName);

    expect(after.documentsExamined)
        .toBeLessThan(before.documentsExamined);

    expect(after.scanRatio).toBe(1);
});
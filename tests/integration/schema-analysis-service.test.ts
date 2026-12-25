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
    SchemaAnalysisService
} from "../../src/services/schema-analysis-service.js";

const databaseName =
    `studio_test_schema_${randomUUID().replaceAll("-", "")}`;

const collectionName = "destinations";

let connectionManager: ConnectionManager;
let client: MongoClient | undefined;
let schemaService: SchemaAnalysisService;

beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;

    if (uri !== "mongodb://127.0.0.1:27017") {
        throw new Error(
            "Only the local test server is allowed"
        );
    }

    connectionManager = new ConnectionManager({ uri });
    client = await connectionManager.connect();

    schemaService = new SchemaAnalysisService(client);
}, 15000);

beforeEach(async () => {
    if (!client) {
        throw new Error("Client is not connected");
    }

    const collection = client
        .db(databaseName)
        .collection(collectionName);

    await collection.deleteMany({});

    await collection.insertMany([
        {
            city: "Dublin",
            visited: true,
            population: 590000,
            location: { country: "Ireland" }
        },
        {
            city: "Paris",
            visited: true,
            population: "2100000",
            location: { country: "France" }
        },
        {
            city: "Tokyo",
            visited: false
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

describe("SchemaAnalysisService", () => {
    it("should analyze collection schema", async () => {
        const result = await schemaService.analyzeCollection(
            databaseName,
            collectionName
        );

        expect(result.sampledDocuments).toBe(3);

        const city = result.fields.find(
            field => field.path === "city"
        );

        expect(city?.occurrences).toBe(3);
        expect(city?.percentage).toBe(100);
        expect(city?.types[0].type).toBe("string");
    });

    it("should detect mixed field types", async () => {
        const result = await schemaService.analyzeCollection(
            databaseName,
            collectionName
        );

        const population = result.fields.find(
            field => field.path === "population"
        );

        expect(population?.occurrences).toBe(2);
        expect(population?.missing).toBe(1);

        expect(population?.types).toHaveLength(2);

        expect(population?.types).toEqual(
            expect.arrayContaining([
                {
                    type: "number",
                    count: 1,
                    percentage: 50
                },
                {
                    type: "string",
                    count: 1,
                    percentage: 50
                }
            ])
        );
    });

    it("should respect sample size", async () => {
        const result = await schemaService.analyzeCollection(
            databaseName,
            collectionName,
            { sampleSize: 2 }
        );

        expect(result.sampledDocuments).toBe(2);
    });

    it("should respect maximum depth", async () => {
        const result = await schemaService.analyzeCollection(
            databaseName,
            collectionName,
            { maxDepth: 1 }
        );

        const paths = result.fields.map(field => field.path);

        expect(paths).toContain("location");
        expect(paths).not.toContain("location.country");
    });

    it("should handle an empty collection", async () => {
        const result = await schemaService.analyzeCollection(
            databaseName,
            "empty_collection"
        );

        expect(result.sampledDocuments).toBe(0);
        expect(result.fields).toEqual([]);
    });

    it("should reject invalid sample size", async () => {
        await expect(
            schemaService.analyzeCollection(
                databaseName,
                collectionName,
                { sampleSize: 0 }
            )
        ).rejects.toThrow(
            "Sample size must be between 1 and 1000"
        );
    });
});
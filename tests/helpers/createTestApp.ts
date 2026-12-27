import "dotenv/config";

import { randomUUID } from "node:crypto";

import {
    ConnectionManager
} from "../../src/services/connection-manager.js";

import {
    DatabaseService
} from "../../src/services/database-service.js";

import {
    createApp
} from "../../src/server/app.js";

import {
    DocumentService
} from "../../src/services/document-service.js";

export async function createTestApp() {
    const uri = process.env.MONGODB_TEST_URI;

    if (uri !== "mongodb://127.0.0.1:27017") {
        throw new Error(
            "A local MONGODB_TEST_URI is required"
        );
    }

    const databaseName =
        `studio_test_http_${randomUUID().replaceAll("-", "")}`;

    const connectionManager =
        new ConnectionManager({ uri });

    async function cleanup() {
        try {
            if (
                connectionManager.isConnected() &&
                databaseName.startsWith("studio_test_http_")
            ) {
                await connectionManager
                    .getClient()
                    .db(databaseName)
                    .dropDatabase();
            }
        } finally {
            await connectionManager.disconnect();
        }
    }

    try {
        const client =
            await connectionManager.connect();

        const database = client.db(databaseName);

        await database
            .collection("destinations")
            .insertOne({
                city: "Dublin",
                country: "Ireland"
            });

        await database.createCollection("users");

        const databaseService = new DatabaseService(client);
        const documentService = new DocumentService(client);

        const app = createApp({
            databaseService,
            documentService
        });

        return {
            app,
            client,
            databaseName,
            connectionManager,
            cleanup
        };
    } catch (error) {
        await cleanup();
        throw error;
    }
}
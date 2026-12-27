import express from "express";

import type {
    DatabaseService
} from "../services/database-service.js";

import {
    createDatabaseRouter
} from "./routes/database-routes.js";

import {
    errorHandler
} from "./middleware/error-handler.js";

import type {
    DocumentService
} from "../services/document-service.js";

import {
    createDocumentRouter
} from "./routes/document-routes.js";

interface AppDependencies {
    databaseService: DatabaseService;
    documentService: DocumentService;
}

export function createApp({
    databaseService,
    documentService
}: AppDependencies) {
    const app = express();

    app.use(express.json());

    app.get("/health", (_req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/databases",
        createDatabaseRouter(databaseService)
    );

    app.use(
        "/api/databases/:databaseName/collections/:collectionName/documents",
        createDocumentRouter(documentService)
    );

    app.use((_req, res) => {
        res.status(404).json({
            error: {
                message: "Route not found"
            }
        });
    });

    app.use(errorHandler);

    return app;
}
import type { DataService } from "./data-service";

import type {
    DatabaseDocument
} from "../types/database";

import { HttpClient } from "./http-client";

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function readData(response: unknown): unknown {
    if (
        !isRecord(response) ||
        !("data" in response)
    ) {
        throw new Error("Invalid API response");
    }

    return response.data;
}

function isStringArray(
    value: unknown
): value is string[] {
    return (
        Array.isArray(value) &&
        value.every(
            item => typeof item === "string"
        )
    );
}

function isDatabaseDocument(
    value: unknown
): value is DatabaseDocument {
    return (
        isRecord(value) &&
        typeof value._id === "string"
    );
}

export class HttpDataService implements DataService {
     private readonly client: HttpClient;

    constructor(client: HttpClient) {
        this.client = client;
    }

    public async listDatabases(): Promise<string[]> {
        const response = await this.client.get(
            "/api/databases"
        );

        const data = readData(response);

        if (!isStringArray(data)) {
            throw new Error(
                "Invalid database response"
            );
        }

        return data;
    }

    public async listCollections(
        databaseName: string
    ): Promise<string[]> {
        const database = encodeURIComponent(
            databaseName
        );

        const response = await this.client.get(
            `/api/databases/${database}/collections`
        );

        const data = readData(response);

        if (!isStringArray(data)) {
            throw new Error(
                "Invalid collection response"
            );
        }

        return data;
    }

    public async findDocuments(
        databaseName: string,
        collectionName: string
    ): Promise<DatabaseDocument[]> {
        const database = encodeURIComponent(
            databaseName
        );

        const collection = encodeURIComponent(
            collectionName
        );

        const response = await this.client.get(
            `/api/databases/${database}` +
            `/collections/${collection}/documents` +
            "?page=1&pageSize=20"
        );

        const data = readData(response);

        if (
            !isRecord(data) ||
            !Array.isArray(data.documents) ||
            !data.documents.every(isDatabaseDocument)
        ) {
            throw new Error(
                "Invalid document response"
            );
        }

        return data.documents;
    }
}
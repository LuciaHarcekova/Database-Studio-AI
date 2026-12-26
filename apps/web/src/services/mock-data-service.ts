import type { DataService } from "./data-service";
import type { DatabaseDocument } from "../types/database";

import {
    databases,
    documentsByNamespace
} from "../data/mock-data";

export class MockDataService implements DataService {

    private async delay(ms: number): Promise<void> {
        return new Promise(resolve => {
            setTimeout(resolve, ms);
        });
    }

    public async listDatabases(): Promise<string[]> {
        await this.delay(500);

        return databases.map(database => database.name);
    }

    public async listCollections(
        databaseName: string
    ): Promise<string[]> {
        await this.delay(500);

        const database = databases.find(
            db => db.name === databaseName
        );

        if (!database) {
            throw new Error("Database not found");
        }

        return [...database.collections];
    }

    public async findDocuments(
        databaseName: string,
        collectionName: string
    ): Promise<DatabaseDocument[]> {
        await this.delay(800);

        const database = databases.find(
            db => db.name === databaseName
        );

        if (!database?.collections.includes(collectionName)) {
            throw new Error("Collection not found");
        }

        const namespace =
            `${databaseName}.${collectionName}`;

        return structuredClone(
            documentsByNamespace[namespace] ?? []
        );
    }
}
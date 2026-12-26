import type { DatabaseDocument } from "../types/database";

export interface DataService {
    listDatabases(): Promise<string[]>;

    listCollections(
        databaseName: string
    ): Promise<string[]>;

    findDocuments(
        databaseName: string,
        collectionName: string
    ): Promise<DatabaseDocument[]>;
}
import type { DataService } from "./data-service";
import type {
    DocumentInput,
    DatabaseDocument,
    DocumentQueryOptions,
    DocumentQueryResult
} from "../types/database";

import {
    databases,
    documentsByNamespace
} from "../data/mock-data";

export class MockDataService implements DataService {

    private documents = structuredClone(documentsByNamespace);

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

    public async queryDocuments(
        databaseName: string,
        collectionName: string,
        options: DocumentQueryOptions
    ): Promise<DocumentQueryResult> {
        const documents = await this.findDocuments(
            databaseName,
            collectionName
        );

        const { page, pageSize } = options;

        const totalDocuments = documents.length;
        const totalPages = Math.ceil(
            totalDocuments / pageSize
        );

        const skip = (page - 1) * pageSize;

        return {
            documents: documents.slice(skip, skip + pageSize),
            totalDocuments,
            page,
            pageSize,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1 && totalPages > 0
        };
    }

    public async insertDocument(
        databaseName: string,
        collectionName: string,
        document: DocumentInput
    ): Promise<void> {
        await this.findDocuments(databaseName, collectionName);

        const namespace = `${databaseName}.${collectionName}`;

        const documents = this.documents[namespace] ?? [];

        documents.push({
            ...structuredClone(document),
            _id: crypto.randomUUID()
        });

        this.documents[namespace] = documents;
    }

    public async updateDocument(
        databaseName: string,
        collectionName: string,
        documentId: string,
        document: DocumentInput
    ): Promise<void> {
        await this.findDocuments(databaseName, collectionName);

        const namespace = `${databaseName}.${collectionName}`;

        const existing = this.documents[namespace]?.find(
            item => item._id === documentId
        );

        if (!existing) {
            throw new Error("Document not found");
        }

        Object.assign(existing, structuredClone(document), {
            _id: documentId
        });
    }

    public async deleteDocument(
        databaseName: string,
        collectionName: string,
        documentId: string
    ): Promise<void> {
        await this.findDocuments(databaseName, collectionName);

        const namespace = `${databaseName}.${collectionName}`;

        const documents = this.documents[namespace] ?? [];

        if (!documents.some(item => item._id === documentId)) {
            throw new Error("Document not found");
        }

        this.documents[namespace] = documents.filter(
            item => item._id !== documentId
        );
    }
}
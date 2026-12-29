import type {
    DatabaseDocument,
    DocumentQueryOptions,
    DocumentQueryResult,
    DocumentInput
} from "../types/database";

export interface DataService {
    listDatabases(): Promise<string[]>;

    listCollections(
        databaseName: string
    ): Promise<string[]>;

    findDocuments(
        databaseName: string,
        collectionName: string
    ): Promise<DatabaseDocument[]>;

    queryDocuments(
        databaseName: string,
        collectionName: string,
        options: DocumentQueryOptions
    ): Promise<DocumentQueryResult>;

    insertDocument(
        databaseName: string,
        collectionName: string,
        document: DocumentInput
    ): Promise<void>;

    updateDocument(
        databaseName: string,
        collectionName: string,
        documentId: string,
        document: DocumentInput
    ): Promise<void>;

    deleteDocument(
        databaseName: string,
        collectionName: string,
        documentId: string
    ): Promise<void>; 
}
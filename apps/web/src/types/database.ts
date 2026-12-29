export interface Database {
    name: string;
    collections: string[];
}

export interface DatabaseDocument {
    _id: string;
    [key: string]: unknown;
}

export type DocumentInput = Record<string, unknown>;

export interface DocumentQueryResult {
    documents: DatabaseDocument[];
    totalDocuments: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface DocumentQueryOptions {
    page: number;
    pageSize: number;
}
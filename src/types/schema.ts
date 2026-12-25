export type SchemaFieldType =
    | "string"
    | "number"
    | "boolean"
    | "null"
    | "undefined"
    | "object"
    | "array"
    | "date"
    | "objectId"
    | "decimal128"
    | "long"
    | "binary"
    | "unknown";

export interface FieldTypeInfo {
    type: SchemaFieldType;
    count: number;
    percentage: number;
}

export interface SchemaField {
    path: string;
    types: FieldTypeInfo[];
    occurrences: number;
    missing: number;
    percentage: number;
}

export interface SchemaAnalysisOptions {
    sampleSize?: number;
    maxDepth?: number;
}

export interface SchemaAnalysisResult {
    databaseName: string;
    collectionName: string;
    sampledDocuments: number;
    fields: SchemaField[];
    executionTimeMs: number;
}
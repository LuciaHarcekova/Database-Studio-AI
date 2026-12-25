import type { Document } from "mongodb";

export type AggregationPipeline = Document[];

export interface AggregationOptions {
    allowDiskUse?: boolean;
    maxTimeMS?: number;
    maxResults?: number;
}

export interface AggregationResult<
    T extends Document = Document
> {
    documents: T[];
    returnedDocuments: number;
    executionTimeMs: number;
    truncated: boolean;
}
import type {
    Document,
    Filter,
    Sort
} from "mongodb";

export interface QueryAnalysisOptions<
    T extends Document
> {
    filter?: Filter<T>;
    sort?: Sort;
    projection?: Document;
    limit?: number;
}

export interface QueryAnalysisResult {
    documentsReturned: number;
    documentsExamined: number;
    keysExamined: number;
    executionTimeMs: number;
    stages: string[];
    indexesUsed: string[];
    usesCollectionScan: boolean;
    usesIndex: boolean;
    scanRatio: number | null;
    winningPlan: Document;
}
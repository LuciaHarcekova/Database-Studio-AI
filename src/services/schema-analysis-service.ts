import type {
    MongoClient,
    Document
} from "mongodb";

import type {
    SchemaAnalysisOptions,
    SchemaAnalysisResult
} from "../types/schema.js";

import {
    analyzeDocuments
} from "../utils/schema-analyzer.js";

export class SchemaAnalysisService {

    constructor(
        private readonly client: MongoClient
    ) { }

    public async analyzeCollection(
        databaseName: string,
        collectionName: string,
        options: SchemaAnalysisOptions = {}
    ): Promise<SchemaAnalysisResult> {
        const {
            sampleSize = 100,
            maxDepth = 5
        } = options;

        if (
            !Number.isSafeInteger(sampleSize) ||
            sampleSize < 1 ||
            sampleSize > 1000
        ) {
            throw new Error(
                "Sample size must be between 1 and 1000"
            );
        }

        if (
            !Number.isSafeInteger(maxDepth) ||
            maxDepth < 1 ||
            maxDepth > 10
        ) {
            throw new Error(
                "Max depth must be between 1 and 10"
            );
        }

        const startedAt = performance.now();

        const documents = await this.client
            .db(databaseName)
            .collection(collectionName)
            .aggregate<Document>(
                [{ $sample: { size: sampleSize } }],
                { maxTimeMS: 10000 }
            )
            .toArray();

        const fields = analyzeDocuments(documents, maxDepth);

        return {
            databaseName,
            collectionName,
            sampledDocuments: documents.length,
            fields,
            executionTimeMs: performance.now() - startedAt
        };
    }
}

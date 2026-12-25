import type {
    MongoClient,
    Document
} from "mongodb";

import type {
    AggregationPipeline,
    AggregationOptions,
    AggregationResult
} from "../types/aggregation.js";

import {
    validatePipeline
} from "../utils/aggregation-validator.js";

export class AggregationService {

    constructor(
        private readonly client: MongoClient
    ) { }

    public async executePipeline<
        T extends Document = Document
    >(
        databaseName: string,
        collectionName: string,
        pipeline: AggregationPipeline,
        options: AggregationOptions = {}
    ): Promise<AggregationResult<T>> {
        validatePipeline(pipeline);

        const {
            allowDiskUse = false,
            maxTimeMS = 10000,
            maxResults = 100
        } = options;

        if (
            !Number.isSafeInteger(maxResults) ||
            maxResults < 1 ||
            maxResults > 1000
        ) {
            throw new Error(
                "Max results must be between 1 and 1000"
            );
        }

        if (
            !Number.isSafeInteger(maxTimeMS) ||
            maxTimeMS < 1 ||
            maxTimeMS > 30000
        ) {
            throw new Error(
                "Max time must be between 1 and 30000 ms"
            );
        }

        const startedAt = performance.now();

        const boundedPipeline = [
            ...pipeline,
            { $limit: maxResults + 1 }
        ];

        const results = await this.client
            .db(databaseName)
            .collection(collectionName)
            .aggregate<T>(boundedPipeline, {
                allowDiskUse,
                maxTimeMS
            })
            .toArray();

        const documents = results.slice(0, maxResults);

        return {
            documents,
            returnedDocuments: documents.length,
            executionTimeMs: performance.now() - startedAt,
            truncated: results.length > maxResults
        };
    }
}


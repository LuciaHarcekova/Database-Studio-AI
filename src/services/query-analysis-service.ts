import type {
    MongoClient,
    Document
} from "mongodb";

import type {
    QueryAnalysisOptions,
    QueryAnalysisResult
} from "../types/query-analysis.js";

export class QueryAnalysisService {
    constructor(private readonly client: MongoClient) { }

    public async analyzeQuery<T extends Document>(
        databaseName: string,
        collectionName: string,
        options: QueryAnalysisOptions<T> = {}
    ): Promise<QueryAnalysisResult> {
        const {
            filter = {},
            sort,
            projection,
            limit
        } = options;

        if (
            limit !== undefined &&
            (!Number.isSafeInteger(limit) || limit < 1)
        ) {
            throw new Error(
                "Limit must be a positive integer"
            );
        }

        const collection = this.client
            .db(databaseName)
            .collection<T>(collectionName);

        const cursor = collection
            .find(filter)
            .maxTimeMS(10000);

        if (sort) {
            cursor.sort(sort);
        }

        if (projection) {
            cursor.project(projection);
        }

        if (limit !== undefined) {
            cursor.limit(limit);
        }

        const explanation = await cursor.explain(
            "executionStats"
        );

        const stats = explanation.executionStats;

        const winningPlan =
            explanation.queryPlanner?.winningPlan;

        if (!stats || !winningPlan) {
            throw new Error(
                "Incomplete query execution statistics"
            );
        }

        const { stages, indexesUsed } =
            this.extractPlanDetails(winningPlan);

        return {
            documentsReturned: stats.nReturned,
            documentsExamined: stats.totalDocsExamined,
            keysExamined: stats.totalKeysExamined,
            executionTimeMs: stats.executionTimeMillis,
            stages,
            indexesUsed,
            usesCollectionScan:
                stages.includes("COLLSCAN"),
            usesIndex:
                indexesUsed.length > 0 ||
                stages.includes("IXSCAN") ||
                stages.includes("DISTINCT_SCAN") ||
                stages.includes("COUNT_SCAN"),
            scanRatio:
                stats.nReturned > 0
                    ? stats.totalDocsExamined /
                    stats.nReturned
                    : null,
            winningPlan
        };
    }

    private extractPlanDetails(
        plan: unknown
    ): {
        stages: string[];
        indexesUsed: string[];
    } {
        const stages = new Set<string>();
        const indexesUsed = new Set<string>();

        function visit(node: unknown): void {
            if (Array.isArray(node)) {
                node.forEach(visit);
                return;
            }

            if (
                node === null ||
                typeof node !== "object"
            ) {
                return;
            }

            const record =
                node as Record<string, unknown>;

            if (typeof record.stage === "string") {
                stages.add(record.stage);
            }

            if (
                typeof record.indexName === "string"
            ) {
                indexesUsed.add(record.indexName);
            }

            for (const value of Object.values(record)) {
                visit(value);
            }
        }

        visit(plan);

        return {
            stages: [...stages],
            indexesUsed: [...indexesUsed]
        };
    }
}
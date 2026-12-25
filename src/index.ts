import { config } from "dotenv";
import { ConnectionRegistry } from "./services/connection-registry.js";
import { DatabaseService } from "./services/database-service.js";
import { DocumentService } from "./services/document-service.js";
import type { Destination } from "./types/destination.js";
import { IndexService } from "./services/index-service.js";
import { AggregationService } from "./services/aggregation-service.js";
import {
    QueryAnalysisService
} from "./services/query-analysis-service.js";
import {
    SchemaAnalysisService
} from "./services/schema-analysis-service.js";

config();

async function main(): Promise<void> {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI environment variable is not set");
    }

    const registry = new ConnectionRegistry();

    registry.register({
        id: "local-dev",
        name: "Local development",
        config: {
            uri,
            maxPoolSize: 10,
            minPoolSize: 0
        }
    });

    try {
        const manager = registry.getManager("local-dev");

        manager.on("statusChanged", (status) => {
            console.log("Connection status:", status);
        });

        const client = await registry.connect("local-dev");

        const health = await manager.checkHealth();

        console.log("Connection health:", health);

        console.table(registry.listConnections());

        const documentService = new DocumentService(client);

        const databaseName = "travel_db";
        const collectionName = "destinations";

        const startTime = performance.now();

        const firstPage = await documentService
            .queryDocuments<Destination>(
                databaseName,
                collectionName,
                {
                    page: 1,
                    pageSize: 3,
                    sort: { city: 1, _id: 1 }
                }
            );
        const executionTime = performance.now() - startTime;
        console.log(`Query took ${executionTime.toFixed(2)} ms`);

        console.log("First page:", firstPage);

        const options = {
            filter: { city: "City_25000" }
        };

        const queryAnalysisService = new QueryAnalysisService(client);
        const indexService = new IndexService(client);

        const before =
            await queryAnalysisService.analyzeQuery(
                databaseName,
                collectionName,
                options
            );

        await indexService.createIndex(
            databaseName,
            collectionName,
            { city: 1 }
        );

        const after =
            await queryAnalysisService.analyzeQuery(
                databaseName,
                collectionName,
                options
            );

        console.table([
            {
                scenario: "Before index",
                returned: before.documentsReturned,
                examined: before.documentsExamined,
                keys: before.keysExamined,
                timeMs: before.executionTimeMs
            },
            {
                scenario: "After index",
                returned: after.documentsReturned,
                examined: after.documentsExamined,
                keys: after.keysExamined,
                timeMs: after.executionTimeMs
            }
        ]);
        const aggregationService = new AggregationService(client);

        const aggregationResult =
            await aggregationService.executePipeline(
                "travel_db",
                "destinations",
                [
                    { $match: { visited: true } },
                    {
                        $group: {
                            _id: "$country",
                            total: { $sum: 1 }
                        }
                    },
                    { $sort: { total: -1 } }
                ]
            );

        console.log("Visited destinations by country:");
        console.table(aggregationResult.documents);

        console.log(
            "Execution time:",
            aggregationResult.executionTimeMs.toFixed(2),
            "ms"
        );

        const schemaService = new SchemaAnalysisService(client);

        const schema = await schemaService.analyzeCollection(
            "travel_db",
            "destinations",
            {
                sampleSize: 100,
                maxDepth: 5
            }
        );

        console.log("Schema analysis");
        console.log("Sampled documents:", schema.sampledDocuments);

        console.table(
            schema.fields.map(field => ({
                field: field.path,
                types: field.types.map(type => type.type).join(", "),
                occurrences: field.occurrences,
                missing: field.missing,
                percentage: `${field.percentage.toFixed(1)}%`
            }))
        );

        console.log(
            "Analysis duration:",
            schema.executionTimeMs.toFixed(2),
            "ms"
        );

    } finally {
        await registry.disconnectAll();
    }

}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
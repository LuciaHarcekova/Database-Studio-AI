import { config } from "dotenv";
import { ConnectionManager } from "./services/connection-manager.js";
import { DatabaseService } from "./services/database-service.js";
import { DocumentService } from "./services/document-service.js";
import type { Destination } from "./types/destination.js";

config();

async function main(): Promise<void> {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI environment variable is not set");
    }

    const connectionManager = new ConnectionManager({ uri });


    try {
        const client = await connectionManager.connect();
        const databaseService = new DatabaseService(client);
        const databases = await databaseService.listDatabase();
        console.log("Databases:", databases);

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
    } finally {
        await connectionManager.disconnect();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
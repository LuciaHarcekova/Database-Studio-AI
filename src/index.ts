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

        for (const dbName of databases) {
            const collection = await databaseService.listCollections(dbName);
            console.log(`Collections in ${dbName}:`, collection);
        }


        const documentService = new DocumentService(client);
        const destinations = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations"
            );

        console.log(destinations);
        const visited = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { visited: true }
            );

        console.log(visited);

        const japaneseDestinations = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { country: "Japan" }
            );

        console.log("Japanese destinations:", japaneseDestinations);

        const tokyo = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { city: "Tokyo" }
            );

        console.log("Tokyo:", tokyo);

        const result = await documentService
            .insertDocument<Destination>(
                "travel_db",
                "destinations",
                {
                    city: "Rome",
                    country: "Italy",
                    visited: false
                }
            );

        const romeId = result.insertedId;

        console.log("Inserted:", result);

        const rome = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { _id: romeId }
            );

        console.log("Rome:", rome);

        const updateResult = await documentService
            .updateDocument<Destination>(
                "travel_db",
                "destinations",
                { _id: romeId },
                { $set: { visited: true } }
            );

        console.log("Update result:", updateResult);

        const updatedRome = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { _id: romeId }
            );

        console.log("Updated Rome:", updatedRome);

        const deleteResult = await documentService
            .deleteDocument<Destination>(
                "travel_db",
                "destinations",
                { _id: romeId }
            );
        console.log("Delete result:", deleteResult);

        const deletedRome = await documentService
            .findDocuments<Destination>(
                "travel_db",
                "destinations",
                { _id: romeId }
            );

        console.log("After deletion:", deletedRome);
        
    } finally {
        await connectionManager.disconnect();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
import "dotenv/config";

import { createApp } from "./app.js";
import {
    ConnectionManager
} from "../services/connection-manager.js";
import {
    DatabaseService
} from "../services/database-service.js";

import {
    DocumentService
} from "../services/document-service.js";

async function main() {
    const uri = process.env.MONGODB_URI;
    const port = Number(process.env.PORT ?? 3000);

    if (!uri) {
        throw new Error("MONGODB_URI is required");
    }

    if (
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535
    ) {
        throw new Error("Invalid PORT");
    }

    const connectionManager =
        new ConnectionManager({ uri });

    try {
        const client =
            await connectionManager.connect();

        const databaseService =
            new DatabaseService(client);

        const documentService = 
            new DocumentService(client);

        const app = createApp({
            databaseService,
            documentService
        });

        const server = app.listen(
            port,
            "127.0.0.1",
            () => {
                console.log(
                    `Server running at http://127.0.0.1:${port}`
                );
            }
        );

        let shuttingDown = false;

        async function shutdown() {
            if (shuttingDown) return;
            shuttingDown = true;

            console.log("Shutting down server...");

            try {
                await new Promise<void>(
                    (resolve, reject) => {
                        server.close(error => {
                            if (error) reject(error);
                            else resolve();
                        });
                    }
                );
            } finally {
                await connectionManager.disconnect();
            }
        }

        function handleShutdown() {
            void shutdown().catch(error => {
                console.error(error);
                process.exitCode = 1;
            });
        }

        process.once("SIGINT", handleShutdown);
        process.once("SIGTERM", handleShutdown);

        server.once("error", error => {
            console.error(error);
            process.exitCode = 1;

            void connectionManager.disconnect()
                .catch(console.error);
        });
    } catch (error) {
        await connectionManager.disconnect();
        throw error;
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
import {config} from "dotenv";
import {ConnectionManager} from "./services/connection-manager.js";
import {DatabaseService} from "./services/database-service.js";

config();

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri){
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
  } finally {
    connectionManager.disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
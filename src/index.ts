import {MongoClient} from "mongodb";
import {config} from "dotenv";

config();

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri){
    throw new Error("MONGODB_URI environment variable is not set");
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB");
    const result = await client.db("admin").command({ ping: 1 });
    console.log(result);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
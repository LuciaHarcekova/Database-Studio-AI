import {MongoClient} from "mongodb";

export class DatabaseService {
    constructor(private readonly client: MongoClient) {}

    public async listDatabase(): Promise<string[]>{
        const result = await this.client.db().admin().listDatabases();
        return result.databases.map(db => db.name);
    }

    public async listCollections(
        databaseName: string
    ): Promise<string[]>{
        const collections = await this.client
            .db(databaseName)
            .listCollections()
            .toArray();
        return collections.map(collection => collection.name);
    }
}
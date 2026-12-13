import type {
    MongoClient,
    IndexSpecification
} from "mongodb";

import type {
    IndexInfo,
    IndexCreationOptions
} from "../types/index.js";

export class IndexService {
    constructor(
        private readonly client: MongoClient
    ) { }

    public async listIndexes(
        databaseName: string,
        collectionName: string
    ): Promise<IndexInfo[]> {

        const indexes = await this.client
            .db(databaseName)
            .collection(collectionName)
            .listIndexes()
            .toArray();

        return indexes.map(index => ({
            name: index.name,
            key: index.key,
            unique:
                index.name === "_id_" ||
                index.unique === true,
            sparse: index.sparse === true,
            hidden: index.hidden === true,
            expireAfterSeconds: index.expireAfterSeconds
        }));
    }

    public async createIndex(
        databaseName: string,
        collectionName: string,
        keys: IndexSpecification,
        options: IndexCreationOptions = {}
    ): Promise<string> {

        const index = await this.client
            .db(databaseName)
            .collection(collectionName)
            .createIndex(keys, options);

        return index;
    }

    public async dropIndex(
        databaseName: string,
        collectionName: string,
        indexName: string
    ): Promise<void> {

        if (!indexName || indexName.trim() === "") {
            throw new Error("Index name cannot be empty");
        }

        if (indexName === "_id_") {
            throw new Error("Cannot drop the _id_ index");
        }

        await this.client
            .db(databaseName)
            .collection(collectionName)
            .dropIndex(indexName);
    }
}
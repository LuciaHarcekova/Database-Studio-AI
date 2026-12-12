import type {
    MongoClient,
    Document,
    Filter,
    WithId,
    OptionalUnlessRequiredId,
    UpdateFilter,
    InsertOneResult,
    UpdateResult,
    DeleteResult
} from "mongodb";

export class DocumentService {
    constructor(private readonly client: MongoClient) { }

    public async findDocuments<T extends Document>(
        databaseName: string,
        collectionName: string,
        filter: Filter<T> = {}
    ): Promise<WithId<T>[]> {
        return this.client.db(databaseName)
            .collection<T>(collectionName)
            .find(filter)
            .toArray();
    }

    public async insertDocument<T extends Document>(
        databaseName: string,
        collectionName: string,
        document: OptionalUnlessRequiredId<T>
    ): Promise<InsertOneResult<T>> {
        return this.client
            .db(databaseName)
            .collection<T>(collectionName)
            .insertOne(document);
    }

    public async updateDocument<T extends Document>(
        databaseName: string,
        collectionName: string,
        filter: Filter<T>,
        update: UpdateFilter<T>
    ): Promise<UpdateResult<T>> {
        if (Object.keys(filter).length === 0) {
            throw new Error("Update filter cannot be empty");
        }

        return this.client
            .db(databaseName)
            .collection<T>(collectionName)
            .updateOne(filter, update);
    }

    public async deleteDocument<T extends Document>(
        databaseName: string,
        collectionName: string,
        filter: Filter<T>
    ): Promise<DeleteResult> {
        if (Object.keys(filter).length === 0) {
            throw new Error("Delete filter cannot be empty");
        }

        return this.client
            .db(databaseName)
            .collection<T>(collectionName)
            .deleteOne(filter);
    }
}
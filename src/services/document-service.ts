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

import type {
    QueryOptions,
    QueryResult
} from "../types/query.js";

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

    public async countDocuments<T extends Document>(
        databaseName: string,
        collectionName: string,
        filter: Filter<T> = {}
    ): Promise<number> {
        return this.client
            .db(databaseName)
            .collection<T>(collectionName)
            .countDocuments(filter);
    }

    public async queryDocuments<T extends Document>(
        databaseName: string,
        collectionName: string,
        options: QueryOptions<T> = {}
    ): Promise<QueryResult<Document>> {
        const {
            filter = {},
            sort = { _id: 1 },
            projection,
            page = 1,
            pageSize = 20
        } = options;

        if (!Number.isSafeInteger(page) || page < 1) {
            throw new Error("Page must be a positive integer");
        }

        if (!Number.isSafeInteger(pageSize) ||
            pageSize < 1 || pageSize > 100) {
            throw new Error("Page size must be between 1 and 100");
        }

        const skip = (page - 1) * pageSize;

        if (!Number.isSafeInteger(skip)) {
            throw new Error("Pagination offset is too large");
        }

        const collection = this.client
            .db(databaseName)
            .collection<T>(collectionName);

        const cursor = collection
            .find(filter)
            .sort(sort)
            .skip(skip)
            .limit(pageSize);

        if (projection) {
            cursor.project<Document>(projection);
        }

        const [documents, totalDocuments] = await Promise.all([
            cursor.toArray(),
            collection.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(
            totalDocuments / pageSize
        );

        return {
            documents,
            totalDocuments,
            page,
            pageSize,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1 && totalPages > 0
        };
    }
}
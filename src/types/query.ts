import type {
    Document,
    Filter,
    Sort
} from "mongodb";

export interface QueryOptions<T extends Document> {
    filter?: Filter<T>;
    sort?: Sort;
    projection?: Document;
    page?: number;
    pageSize?: number;
}

export interface QueryResult<T> {
    documents: T[];
    totalDocuments: number;
    page: number
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}
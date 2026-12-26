export interface Database {
    name: string;
    collections: string[];
}

export interface DatabaseDocument {
    _id: string;
    [key: string]: unknown;
}
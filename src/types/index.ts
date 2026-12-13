import type { Document } from "mongodb";

export interface IndexInfo {
    name: string;
    key: Document;
    unique: boolean;
    sparse: boolean;
    hidden: boolean;
    expireAfterSeconds?: number;
}

export interface IndexCreationOptions {
    name?: string;
    unique?: boolean;
    sparse?: boolean;
    hidden?: boolean;
    expireAfterSeconds?: number;
}
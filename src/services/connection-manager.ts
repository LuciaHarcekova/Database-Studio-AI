import {MongoClient} from "mongodb";
import type {ConnectionConfig} from "../types/connection.js";

export class ConnectionManager {
    private client: MongoClient | null = null;
    private readonly config: ConnectionConfig;

    constructor(config: ConnectionConfig) {
        this.config = config;
    }

    public async connect(): Promise<MongoClient> {

        if (this.client) {
            return this.client;
        }

        const client = new MongoClient(this.config.uri, {
            serverSelectionTimeoutMS: this.config.serverSelectionTimeoutMS ?? 5000
        });

        try {
            await client.connect();
            this.client = client;
            return client;
        } catch (error) {
            console.error("Failed to connect to MongoDB:", error);
            await client.close();
            throw error;
        } 
    }

    public getClient(): MongoClient {
        if (!this.client) {
            throw new Error("Client is not connected.");
        }
        return this.client;
    }

    public isConnected(): boolean {
        return this.client !== null;
    }

    public async disconnect(): Promise<void> {
        if (this.client) {
            await this.client.close();
            this.client = null;
        }
    }
}
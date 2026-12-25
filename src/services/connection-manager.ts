import { MongoClient } from "mongodb";

import type {
    ConnectionConfig,
    ConnectionStatus,
    ConnectionHealth
} from "../types/connection.js";
import { EventEmitter } from "node:events";

type ConnectionEvents = {
    statusChanged: [status: ConnectionStatus];
};

export class ConnectionManager
    extends EventEmitter<ConnectionEvents> {
    private client: MongoClient | null = null;

    private connectionPromise:
        Promise<MongoClient> | null = null;

    private disconnectPromise:
        Promise<void> | null = null;

    private status: ConnectionStatus =
        "disconnected";

   constructor(
    private readonly config: ConnectionConfig
) {
    super();
}

    public getStatus(): ConnectionStatus {
        return this.status;
    }

    public async connect(): Promise<MongoClient> {
        if (this.disconnectPromise) {
            throw new Error(
                "Connection is disconnecting"
            );
        }

        if (this.client) {
            if (this.status === "error") {
                throw new Error(
                    "Disconnect before reconnecting"
                );
            }

            return this.client;
        }

        if (this.connectionPromise) {
            return this.connectionPromise;
        }

        this.setStatus("connecting");

        this.connectionPromise =
            this.establishConnection();

        try {
            return await this.connectionPromise;
        } finally {
            this.connectionPromise = null;
        }
    }

    private async establishConnection():
        Promise<MongoClient> {

        const { uri, ...options } = this.config;
        let client: MongoClient | null = null;

        try {
            client = new MongoClient(uri, {
                serverSelectionTimeoutMS: 5000,
                maxPoolSize: 10,
                minPoolSize: 0,
                ...options
            });

            await client.connect();

            this.client = client;
            this.setStatus("connected");

            return client;
        } catch (error) {
            this.status = "error";

            try {
                await client?.close();
            } catch {
                // Preserve the original connection error.
            }

            throw error;
        }
    }

    public getClient(): MongoClient {
        if (
            !this.client ||
            this.status !== "connected" ||
            this.disconnectPromise
        ) {
            throw new Error(
                "MongoDB client is not connected"
            );
        }

        return this.client;
    }

    public isConnected(): boolean {
        return this.status === "connected" &&
            !this.disconnectPromise;
    }

    public async disconnect(): Promise<void> {
        if (this.disconnectPromise) {
            return this.disconnectPromise;
        }

        this.disconnectPromise =
            this.closeConnection();

        try {
            await this.disconnectPromise;
        } finally {
            this.disconnectPromise = null;
        }
    }

    private setStatus(status: ConnectionStatus): void {
    if (this.status === status) {
        return;
    }

    this.status = status;
    this.emit("statusChanged", status);
}

    private async closeConnection(): Promise<void> {
        if (this.connectionPromise) {
            try {
                await this.connectionPromise;
            } catch {
                // Failed connection already cleaned up.
            }
        }

       this.setStatus("disconnecting");

        try {
            await this.client?.close();
            this.client = null;
            this.setStatus("disconnected");
        } catch (error) {
            this.status = "error";
            throw error;
        }
    }

    public async checkHealth():
        Promise<ConnectionHealth> {

        const startedAt = performance.now();

        try {
            const client = this.getClient();

            await client.db("admin").command({
                ping: 1
            });

            return {
                healthy: true,
                latencyMs:
                    performance.now() - startedAt,
                checkedAt: new Date()
            };
        } catch {
            return {
                healthy: false,
                latencyMs:
                    performance.now() - startedAt,
                checkedAt: new Date()
            };
        }
    }
}
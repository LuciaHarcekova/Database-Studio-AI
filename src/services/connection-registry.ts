import type { MongoClient } from "mongodb";

import {
    ConnectionManager
} from "./connection-manager.js";

import type {
    ConnectionProfile,
    ConnectionInfo
} from "../types/connection.js";

interface RegisteredConnection {
    name: string;
    manager: ConnectionManager;
}

export class ConnectionRegistry {
    private readonly connections =
        new Map<string, RegisteredConnection>();

    public register(profile: ConnectionProfile): void {
        if (!profile.id.trim()) {
            throw new Error("Connection ID is required");
        }

        if (this.connections.has(profile.id)) {
            throw new Error(
                "Connection ID already exists"
            );
        }

        this.connections.set(profile.id, {
            name: profile.name,
            manager: new ConnectionManager(
                profile.config
            )
        });
    }

    public getManager(id: string): ConnectionManager {
        const connection = this.connections.get(id);

        if (!connection) {
            throw new Error(
                "Connection not found"
            );
        }

        return connection.manager;
    }

    public async connect(id: string):
        Promise<MongoClient> {

        return this.getManager(id).connect();
    }

    public async disconnect(id: string):
        Promise<void> {

        await this.getManager(id).disconnect();
    }

    public listConnections(): ConnectionInfo[] {
        return Array.from(this.connections.entries())
            .map(([id, connection]) => ({
                id,
                name: connection.name,
                status: connection.manager.getStatus()
            }));
    }

    public async remove(id: string): Promise<void> {
        await this.disconnect(id);
        this.connections.delete(id);
    }

    public async disconnectAll(): Promise<void> {
        const results = await Promise.allSettled(
            Array.from(this.connections.values())
                .map(connection =>
                    connection.manager.disconnect()
                )
        );

        const errors = results
            .filter(result => result.status === "rejected")
            .map(result => result.reason);

        if (errors.length > 0) {
            throw new AggregateError(
                errors,
                "Failed to close some connections"
            );
        }
    }
}
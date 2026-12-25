import { describe, it, expect } from "vitest";

import {
    ConnectionRegistry
} from "../../src/services/connection-registry.js";

describe("ConnectionRegistry", () => {
    it("should register a connection", () => {
        const registry = new ConnectionRegistry();

        registry.register({
            id: "local",
            name: "Local MongoDB",
            config: {
                uri: "mongodb://localhost:27017"
            }
        });

        expect(registry.listConnections()).toEqual([
            {
                id: "local",
                name: "Local MongoDB",
                status: "disconnected"
            }
        ]);
    });

    it("should reject duplicate connection IDs", () => {
        const registry = new ConnectionRegistry();

        const profile = {
            id: "local",
            name: "Local MongoDB",
            config: {
                uri: "mongodb://localhost:27017"
            }
        };

        registry.register(profile);

        expect(() =>
            registry.register(profile)
        ).toThrow("Connection ID already exists");
    });

    it("should reject unknown connection IDs", () => {
        const registry = new ConnectionRegistry();

        expect(() =>
            registry.getManager("unknown")
        ).toThrow("Connection not found");
    });

    it("should not expose credentials", () => {
        const registry = new ConnectionRegistry();

        registry.register({
            id: "private",
            name: "Private connection",
            config: {
                uri: "mongodb://user:secret@localhost:27017"
            }
        });

        const result = JSON.stringify(
            registry.listConnections()
        );

        expect(result).not.toContain("secret");
        expect(result).not.toContain("mongodb://");
    });
});
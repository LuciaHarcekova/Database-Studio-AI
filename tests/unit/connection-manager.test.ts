import { describe, it, expect } from "vitest";

import {
    ConnectionManager
} from "../../src/services/connection-manager.js";

describe("ConnectionManager", () => {
    it("should initially be disconnected", () => {
        const manager = new ConnectionManager({
            uri: "mongodb://localhost:27017"
        });

        expect(manager.getStatus()).toBe(
            "disconnected"
        );

        expect(manager.isConnected()).toBe(false);
    });

    it("should reject getClient before connecting", () => {
        const manager = new ConnectionManager({
            uri: "mongodb://localhost:27017"
        });

        expect(() => manager.getClient()).toThrow(
            "MongoDB client is not connected"
        );
    });
});
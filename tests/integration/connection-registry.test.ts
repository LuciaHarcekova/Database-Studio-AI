import "dotenv/config";

import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach
} from "vitest";

import {
    ConnectionRegistry
} from "../../src/services/connection-registry.js";

let registry: ConnectionRegistry;

beforeEach(() => {
    const uri = process.env.MONGODB_TEST_URI;

    if (uri !== "mongodb://127.0.0.1:27017") {
        throw new Error(
            "Only the local test server is allowed"
        );
    }

    registry = new ConnectionRegistry();

    registry.register({
        id: "local-a",
        name: "Local A",
        config: { uri }
    });

    registry.register({
        id: "local-b",
        name: "Local B",
        config: { uri }
    });
});

afterEach(async () => {
    await registry?.disconnectAll();
});

describe("ConnectionRegistry integration", () => {
    it("should connect to MongoDB", async () => {
        await registry.connect("local-a");

        expect(
            registry.getManager("local-a").getStatus()
        ).toBe("connected");
    });

    it("should reuse the same client", async () => {
        const first = await registry.connect("local-a");
        const second = await registry.connect("local-a");

        expect(first).toBe(second);
    });

    it("should reuse concurrent connections", async () => {
        const [first, second, third] =
            await Promise.all([
                registry.connect("local-a"),
                registry.connect("local-a"),
                registry.connect("local-a")
            ]);

        expect(first).toBe(second);
        expect(second).toBe(third);
    });

    it("should manage independent clients", async () => {
        const [first, second] =
            await Promise.all([
                registry.connect("local-a"),
                registry.connect("local-b")
            ]);

        expect(first).not.toBe(second);

        await registry.disconnect("local-a");

        expect(
            registry.getManager("local-b").isConnected()
        ).toBe(true);
    });

    it("should check connection health", async () => {
        await registry.connect("local-a");

        const health = await registry
            .getManager("local-a")
            .checkHealth();

        expect(health.healthy).toBe(true);
        expect(health.latencyMs).toBeGreaterThanOrEqual(0);
    });

    it("should disconnect all connections", async () => {
        await registry.connect("local-a");
        await registry.connect("local-b");

        await registry.disconnectAll();

        expect(
            registry.listConnections().every(
                connection =>
                    connection.status === "disconnected"
            )
        ).toBe(true);
    });
});
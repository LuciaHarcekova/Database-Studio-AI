import { describe, it, expect, vi } from "vitest";
import type { MongoClient } from "mongodb";

import {
    AggregationService
} from "../../src/services/aggregation-service.js";

describe("AggregationService", () => {
    it("should reject invalid maxResults", async () => {
        const db = vi.fn();

        const client = {
            db
        } as unknown as MongoClient;

        const service = new AggregationService(client);

        await expect(
            service.executePipeline(
                "travel_db",
                "destinations",
                [],
                { maxResults: 0 }
            )
        ).rejects.toThrow(
            "Max results must be between 1 and 1000"
        );

        expect(db).not.toHaveBeenCalled();
    });
});
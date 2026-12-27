import { vi } from "vitest";
import type { DataService } from "../../src/services/data-service";

export function createTestDataService() {
    return {
        listDatabases: vi.fn<DataService["listDatabases"]>()
            .mockResolvedValue(["admin", "travel_db"]),

        listCollections: vi.fn<DataService["listCollections"]>()
            .mockResolvedValue(["destinations", "users"]),

        findDocuments: vi.fn<DataService["findDocuments"]>()
            .mockResolvedValue([
                {
                    _id: "1",
                    city: "Dublin",
                    country: "Ireland",
                    visited: true
                }
            ])
    } satisfies DataService;
}
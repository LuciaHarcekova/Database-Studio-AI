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
            ]),

        queryDocuments: vi.fn<DataService["queryDocuments"]>()
            .mockResolvedValue({
                documents: [
                    {
                        _id: "1",
                        city: "Dublin",
                        country: "Ireland",
                        visited: true
                    }
                ],
                totalDocuments: 1,
                page: 1,
                pageSize: 3,
                totalPages: 1,
                hasNextPage: false,
                hasPreviousPage: false
            }),

        insertDocument: vi.fn<DataService["insertDocument"]>()
            .mockResolvedValue(undefined),

        updateDocument: vi.fn<DataService["updateDocument"]>()
            .mockResolvedValue(undefined),

        deleteDocument: vi.fn<DataService["deleteDocument"]>()
            .mockResolvedValue(undefined)

    } satisfies DataService;
}
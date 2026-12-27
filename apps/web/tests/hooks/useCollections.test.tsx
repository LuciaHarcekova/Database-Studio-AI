import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

import { useCollections } from "../../src/hooks/useCollections";
import { createTestDataService } from "../helpers/createTestDataService";
import { createWrapper } from "../helpers/createWrapper";

describe("useCollections", () => {
    it("does not fetch when no database is selected", () => {
        const service = createTestDataService();

        const { result } = renderHook(
            () => useCollections(null),
            {
                wrapper: createWrapper(service)
            }
        );

        expect(result.current).toEqual({
            status: "idle"
        });

        expect(service.listCollections)
            .not.toHaveBeenCalled();
    });

    it("fetches collections for the selected database", async () => {
        const service = createTestDataService();

        const { result } = renderHook(
            () => useCollections("travel_db"),
            {
                wrapper: createWrapper(service)
            }
        );

        await waitFor(() => {
            expect(result.current).toEqual({
                status: "success",
                data: ["destinations", "users"]
            });
        });

        expect(service.listCollections)
            .toHaveBeenCalledWith("travel_db");
    });

    it("does not refetch when dependencies remain unchanged", async () => {
        const service = createTestDataService();

        const { result, rerender } = renderHook(
            ({ database }) => useCollections(database),
            {
                initialProps: {
                    database: "travel_db"
                },
                wrapper: createWrapper(service)
            }
        );

        await waitFor(() => {
            expect(result.current.status).toBe("success");
        });

        rerender({ database: "travel_db" });

        expect(service.listCollections)
            .toHaveBeenCalledOnce();
    });

    it("refetches when the database changes", async () => {
        const service = createTestDataService();

        service.listCollections
            .mockResolvedValueOnce(["destinations"])
            .mockResolvedValueOnce(["system.version"]);

        const { result, rerender } = renderHook(
            ({ database }) => useCollections(database),
            {
                initialProps: {
                    database: "travel_db"
                },
                wrapper: createWrapper(service)
            }
        );

        await waitFor(() => {
            expect(result.current).toEqual({
                status: "success",
                data: ["destinations"]
            });
        });

        rerender({ database: "admin" });

        await waitFor(() => {
            expect(result.current).toEqual({
                status: "success",
                data: ["system.version"]
            });
        });

        expect(service.listCollections)
            .toHaveBeenCalledTimes(2);

        expect(service.listCollections)
            .toHaveBeenLastCalledWith("admin");
    });
});
import { describe, it, expect, vi } from "vitest";
import {
    act,
    renderHook,
    waitFor
} from "@testing-library/react";

import { useAsyncData } from "../../src/hooks/useAsyncData";

describe("useAsyncData", () => {
    it("returns idle when no fetch function is provided", () => {
        const { result } = renderHook(() =>
            useAsyncData<string[]>(null)
        );

        expect(result.current).toEqual({
            status: "idle"
        });
    });

    it("returns loading while fetching", () => {
        const fetchData = vi.fn(
            () => new Promise<string[]>(() => {})
        );

        const { result } = renderHook(() =>
            useAsyncData(fetchData)
        );

        expect(result.current).toEqual({
            status: "loading"
        });
    });

    it("returns data when the request succeeds", async () => {
        const fetchData = vi.fn()
            .mockResolvedValue(["travel_db"]);

        const { result } = renderHook(() =>
            useAsyncData(fetchData)
        );

        await waitFor(() => {
            expect(result.current).toEqual({
                status: "success",
                data: ["travel_db"]
            });
        });

        expect(fetchData).toHaveBeenCalledOnce();
    });

    it("returns an error when the request fails", async () => {
        const fetchData = vi.fn()
            .mockRejectedValue(new Error("Connection failed"));

        const { result } = renderHook(() =>
            useAsyncData(fetchData)
        );

        await waitFor(() => {
            expect(result.current).toEqual({
                status: "error",
                error: "Connection failed"
            });
        });
    });

    it("ignores an obsolete response", async () => {
        let resolveFirst!: (value: string[]) => void;
        let resolveSecond!: (value: string[]) => void;

        const firstRequest = vi.fn(
            () => new Promise<string[]>(resolve => {
                resolveFirst = resolve;
            })
        );

        const secondRequest = vi.fn(
            () => new Promise<string[]>(resolve => {
                resolveSecond = resolve;
            })
        );

        const { result, rerender } = renderHook(
            ({ fetchData }) => useAsyncData(fetchData),
            {
                initialProps: {
                    fetchData: firstRequest
                }
            }
        );

        rerender({ fetchData: secondRequest });

        await act(async () => {
            resolveSecond(["system.version"]);
        });

        expect(result.current).toEqual({
            status: "success",
            data: ["system.version"]
        });

        await act(async () => {
            resolveFirst(["destinations", "users"]);
        });

        expect(result.current).toEqual({
            status: "success",
            data: ["system.version"]
        });
    });
});
import { describe, it, expect, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import {
    useDocumentMutations
} from "../../src/hooks/useDocumentMutations";

describe("useDocumentMutations", () => {
    it("starts in idle state", () => {
        const { result } = renderHook(
            () => useDocumentMutations()
        );

        expect(result.current.state).toEqual({
            status: "idle"
        });
    });

    it("handles successful mutations", async () => {
        const { result } = renderHook(
            () => useDocumentMutations()
        );

        const operation = vi.fn()
            .mockResolvedValue(undefined);

        await act(async () => {
            expect(
                await result.current.mutate(operation)
            ).toBe(true);
        });

        expect(result.current.state).toEqual({
            status: "success"
        });

        expect(operation).toHaveBeenCalledOnce();
    });

    it("handles failed mutations", async () => {
        const { result } = renderHook(
            () => useDocumentMutations()
        );

        const operation = vi.fn().mockRejectedValue(
            new Error("Database unavailable")
        );

        await act(async () => {
            expect(
                await result.current.mutate(operation)
            ).toBe(false);
        });

        expect(result.current.state).toEqual({
            status: "error",
            error: "Database unavailable"
        });
    });

    it("prevents overlapping mutations", async () => {
        const { result } = renderHook(
            () => useDocumentMutations()
        );

        let resolve!: () => void;
        let firstMutation!: Promise<boolean>;

        const operation = vi.fn(
            () => new Promise<void>(done => {
                resolve = done;
            })
        );

        act(() => {
            firstMutation = result.current.mutate(operation);
        });

        expect(result.current.state.status).toBe("pending");

        await act(async () => {
            expect(
                await result.current.mutate(operation)
            ).toBe(false);
        });

        expect(operation).toHaveBeenCalledOnce();

        await act(async () => {
            resolve();
            await firstMutation;
        });

        expect(result.current.state.status).toBe("success");
    });
});
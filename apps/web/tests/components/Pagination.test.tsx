import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
    Pagination
} from "../../src/components/Pagination";

const props = {
    page: 1,
    totalPages: 3,
    totalDocuments: 8,
    hasNextPage: true,
    hasPreviousPage: false
};

describe("Pagination", () => {
    it("displays the current page", () => {
        render(
            <Pagination
                {...props}
                onPageChange={vi.fn()}
            />
        );

        expect(
            screen.getByText("Page 1 of 3")
        ).toBeInTheDocument();
    });

    it("disables previous on the first page", () => {
        render(
            <Pagination
                {...props}
                onPageChange={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "Previous" })
        ).toBeDisabled();
    });

    it("requests the next page", async () => {
        const onPageChange = vi.fn();
        const user = userEvent.setup();

        render(
            <Pagination
                {...props}
                onPageChange={onPageChange}
            />
        );

        await user.click(
            screen.getByRole("button", { name: "Next" })
        );

        expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it("disables next on the last page", () => {
        render(
            <Pagination
                {...props}
                page={3}
                hasNextPage={false}
                hasPreviousPage={true}
                onPageChange={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "Next" })
        ).toBeDisabled();
    });
});
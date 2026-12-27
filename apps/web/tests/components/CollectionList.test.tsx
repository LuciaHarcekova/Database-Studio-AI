import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CollectionList } from "../../src/components/CollectionList";

describe("CollectionList", () => {
    it("renders collection names", () => {
        render(
            <CollectionList
                collections={["destinations", "users"]}
                selectedCollection={null}
                onSelect={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "destinations" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "users" })
        ).toBeInTheDocument();
    }); 

    it("display empty state when no collections exist", () => {
        render(
            <CollectionList
                collections={[]}
                selectedCollection={null}
                onSelect={vi.fn()}
            />
        );

        expect(
            screen.getByText("No collections found.")
        ).toBeInTheDocument();
    });

     it("calls onSelect when clicked", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();

        render(
            <CollectionList
                collections={["destinations"]}
                selectedCollection={null}
                onSelect={onSelect}
            />
        );

        await user.click(
            screen.getByRole("button", {
                name: "destinations"
            })
        );

        expect(onSelect).toHaveBeenCalledWith(
            "destinations"
        );
    });
});
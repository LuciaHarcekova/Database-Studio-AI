import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DatabaseList } from "../../src/components/DatabaseList";

describe("DatabaseList", () => {
    it("renders database names", () => {
        render(
            <DatabaseList
                databases={["admin", "travel_db"]}
                selectedDatabase={null}
                onSelect={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "admin" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "travel_db" })
        ).toBeInTheDocument();
    });

    it("marks the selected database", () => {
        render(
            <DatabaseList
                databases={["admin", "travel_db"]}
                selectedDatabase="travel_db"
                onSelect={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "travel_db" })
        ).toHaveAttribute("aria-pressed", "true");

        expect(
            screen.getByRole("button", { name: "admin" })
        ).toHaveAttribute("aria-pressed", "false");
    });

    it("calls onSelect when a database is clicked", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();

        render(
            <DatabaseList
                databases={["admin", "travel_db"]}
                selectedDatabase={null}
                onSelect={onSelect}
            />
        );

        await user.click(
            screen.getByRole("button", { name: "travel_db" })
        );

        expect(onSelect).toHaveBeenCalledOnce();
        expect(onSelect).toHaveBeenCalledWith("travel_db");
    });
});
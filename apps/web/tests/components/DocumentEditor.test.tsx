import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
    DocumentEditor
} from "../../src/components/DocumentEditor";

describe("DocumentEditor", () => {
    it("displays the initial document", () => {
        render(
            <DocumentEditor
                initialDocument={{ city: "Dublin" }}
                pending={false}
                onSave={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        expect(
            screen.getByRole("textbox")
        ).toHaveValue(
            JSON.stringify({ city: "Dublin" }, null, 2)
        );
    });

    it("submits a valid document", async () => {
        const onSave = vi.fn().mockResolvedValue(undefined);
        const user = userEvent.setup();

        render(
            <DocumentEditor
                initialDocument={{ city: "Dublin" }}
                pending={false}
                onSave={onSave}
                onCancel={vi.fn()}
            />
        );

        await user.click(
            screen.getByRole("button", { name: "Save" })
        );

        expect(onSave).toHaveBeenCalledWith({
            city: "Dublin"
        });
    });

    it("rejects invalid JSON", async () => {
        const onSave = vi.fn();
        const user = userEvent.setup();

        render(
            <DocumentEditor
                initialDocument={{}}
                pending={false}
                onSave={onSave}
                onCancel={vi.fn()}
            />
        );

        const input = screen.getByRole("textbox");

        await user.clear(input);
        await user.type(input, "invalid JSON");

        await user.click(
            screen.getByRole("button", { name: "Save" })
        );

        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });

    it("rejects changes to _id", async () => {
        const onSave = vi.fn();
        const user = userEvent.setup();

        render(
            <DocumentEditor
                initialDocument={{ _id: "123" }}
                pending={false}
                onSave={onSave}
                onCancel={vi.fn()}
            />
        );

        await user.click(
            screen.getByRole("button", { name: "Save" })
        );

        expect(screen.getByRole("alert"))
            .toHaveTextContent("_id cannot be edited");

        expect(onSave).not.toHaveBeenCalled();
    });

    it("disables saving while pending", () => {
        render(
            <DocumentEditor
                initialDocument={{}}
                pending={true}
                onSave={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", { name: "Saving..." })
        ).toBeDisabled();
    });
});
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { AsyncContent } from "../../src/components/common/AsyncContent";

describe("AsyncContent", () => {
    it("renders a loading message", () => {
        render(
            <AsyncContent<string[]>
                state={{ status: "loading" }}
                loadingMessage="Loading databases..."
            >
                {() => <div>Data loaded</div>}
            </AsyncContent>
        );

        expect(
            screen.getByRole("status")
        ).toHaveTextContent("Loading databases...");

        expect(
            screen.queryByText("Data loaded")
        ).not.toBeInTheDocument();
    });

    it("passes successful data to the render function", () => {
        const renderData = vi.fn(
            (data: string[]) => <div>{data.join(", ")}</div>
        );

        render(
            <AsyncContent
                state={{
                    status: "success",
                    data: ["admin", "travel_db"]
                }}
            >
                {renderData}
            </AsyncContent>
        );

        expect(
            screen.getByText("admin, travel_db")
        ).toBeInTheDocument();

        expect(renderData).toHaveBeenCalledWith(
            ["admin", "travel_db"]
        );
    });
});
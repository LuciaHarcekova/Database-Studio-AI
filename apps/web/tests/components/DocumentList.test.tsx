import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { DocumentList } from "../../src/components/DocumentList";

describe("DocumentList", () => {
    it("renders documents", () => {
        render(
            <DocumentList
                documents={[
                    {
                        _id: "1",
                        city: "Dublin",
                        country: "Ireland"
                    }
                ]}
            />
        );

        expect(
            screen.getByText("1 documents")
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Dublin/)
        ).toBeInTheDocument();
    });

    it("displays an empty state", () => {
        render(<DocumentList documents={[]} />);

        expect(
            screen.getByText("No documents found.")
        ).toBeInTheDocument();
    });
});
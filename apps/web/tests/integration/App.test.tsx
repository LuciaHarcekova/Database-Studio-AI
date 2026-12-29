import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import App from "../../src/App";
import { DataServiceProvider } from "../../src/context/DataServiceProvider";
import { createTestDataService } from "../helpers/createTestDataService";

describe("Data Explorer", () => {
    it("allows the user to browse database documents", async () => {
        const service = createTestDataService();
        const user = userEvent.setup();

        render(
            <DataServiceProvider dataService={service}>
                <App />
            </DataServiceProvider>
        );

        await user.click(
            await screen.findByRole("button", {
                name: "travel_db"
            })
        );

        await user.click(
            await screen.findByRole("button", {
                name: "destinations"
            })
        );

        expect(
            await screen.findByText(/Dublin/)
        ).toBeInTheDocument();

        expect(service.listCollections)
            .toHaveBeenCalledWith("travel_db");

        expect(service.queryDocuments).toHaveBeenCalledWith(
            "travel_db",
            "destinations",
            {
                page: 1,
                pageSize: 3
            }
        );
    });

    it("displays an error when databases cannot be loaded", async () => {
        const service = createTestDataService();

        service.listDatabases.mockRejectedValue(
            new Error("Connection failed")
        );

        render(
            <DataServiceProvider dataService={service}>
                <App />
            </DataServiceProvider>
        );

        expect(
            await screen.findByRole("alert")
        ).toHaveTextContent("Connection failed");
    });
});
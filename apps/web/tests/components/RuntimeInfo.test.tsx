import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    render,
    screen
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
    RuntimeInfo
} from "../../src/components/RuntimeInfo";

import type {
    DesktopAPI
} from "../../src/types/desktop-api";

const desktopAPI: DesktopAPI = {
    runtime: "electron",
    platform: "darwin",
    architecture: "arm64",
    versions: {
        electron: "1.0.0",
        chrome: "2.0.0",
        node: "3.0.0"
    }
};

describe("RuntimeInfo", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("displays the browser environment", () => {
        vi.stubGlobal("desktopAPI", undefined);

        render(<RuntimeInfo />);

        expect(
            screen.getByText("Running in browser")
        ).toBeInTheDocument();
    });

    it("displays the Electron environment", () => {
        vi.stubGlobal("desktopAPI", desktopAPI);

        render(<RuntimeInfo />);

        expect(
            screen.getByText("Running in Electron")
        ).toBeInTheDocument();
    });

    it("displays desktop runtime information", async () => {
        vi.stubGlobal("desktopAPI", desktopAPI);

        const user = userEvent.setup();

        render(<RuntimeInfo />);

        await user.click(
            screen.getByText("Runtime information")
        );

        expect(
            screen.getByText("darwin")
        ).toBeVisible();

        expect(
            screen.getByText("arm64")
        ).toBeVisible();

        expect(
            screen.getByText("1.0.0")
        ).toBeVisible();
    });
});
import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    detectRuntime,
    getRuntime
} from "../../src/utils/runtime";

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

describe("Runtime detection", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("detects the web environment", () => {
        expect(detectRuntime()).toEqual({
            type: "web"
        });
    });

    it("detects the Electron environment", () => {
        expect(
            detectRuntime(desktopAPI)
        ).toEqual({
            type: "desktop",
            api: desktopAPI
        });
    });

    it("preserves desktop runtime information", () => {
        const result = detectRuntime(desktopAPI);

        expect(result.type).toBe("desktop");

        if (result.type === "desktop") {
            expect(result.api.platform).toBe("darwin");
            expect(result.api.architecture).toBe("arm64");
        }
    });

    it("reads the API from the browser environment", () => {
        vi.stubGlobal("desktopAPI", desktopAPI);

        expect(getRuntime()).toEqual({
            type: "desktop",
            api: desktopAPI
        });
    });

    it("supports environments without window", () => {
        vi.stubGlobal("window", undefined);

        expect(getRuntime()).toEqual({
            type: "web"
        });
    });
});
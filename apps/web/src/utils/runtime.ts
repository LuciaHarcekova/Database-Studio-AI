import type {
    DesktopAPI
} from "../types/desktop-api";

export type RuntimeEnvironment =
    | {
        type: "web";
    }
    | {
        type: "desktop";
        api: DesktopAPI;
    };

export function detectRuntime(
    desktopAPI?: DesktopAPI
): RuntimeEnvironment {
    if (desktopAPI?.runtime === "electron") {
        return {
            type: "desktop",
            api: desktopAPI
        };
    }

    return {
        type: "web"
    };
}

export function getRuntime(): RuntimeEnvironment {
    return detectRuntime(
        typeof window !== "undefined"
            ? window.desktopAPI
            : undefined
    );
}
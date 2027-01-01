import { contextBridge } from "electron";

const desktopAPI = {
    runtime: "electron" as const,

    platform: process.platform,

    architecture: process.arch,

    versions: {
        electron: process.versions.electron ?? "unknown",
        chrome: process.versions.chrome ?? "unknown",
        node: process.versions.node ?? "unknown"
    }
};

contextBridge.exposeInMainWorld(
    "desktopAPI",
    desktopAPI
);
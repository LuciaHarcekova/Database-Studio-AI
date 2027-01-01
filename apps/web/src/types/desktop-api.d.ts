export interface DesktopAPI {
    readonly runtime: "electron";

    readonly platform: string;

    readonly architecture: string;

    readonly versions: {
        readonly electron: string;
        readonly chrome: string;
        readonly node: string;
    };
}

declare global {
    interface Window {
        readonly desktopAPI?: DesktopAPI;
    }
}
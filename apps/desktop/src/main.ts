import {
    app,
    BrowserWindow
} from "electron";

let mainWindow: BrowserWindow | null = null;

async function createWindow(): Promise<void> {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        title: "Database Studio AI",
        backgroundColor: "#ffffff",

        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });

    await mainWindow.loadURL(
        "http://localhost:5173"
    );
}

app.whenReady()
    .then(async () => {
        await createWindow();

        app.on("activate", () => {
            if (
                BrowserWindow.getAllWindows().length === 0
            ) {
                void createWindow().catch(console.error);
            }
        });
    })
    .catch(error => {
        console.error(
            "Failed to start desktop application:",
            error
        );

        app.quit();
    });

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { MockDataService } from "./services/mock-data-service";
import { DataServiceProvider } from "./context/DataServiceProvider";
import "./index.css";

const dataService = new MockDataService();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <DataServiceProvider dataService={dataService}>
            <App />
        </DataServiceProvider>
    </StrictMode>
);
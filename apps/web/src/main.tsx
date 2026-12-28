import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";

import {
    DataServiceProvider
} from "./context/DataServiceProvider";

import { HttpClient } from "./services/http-client";

import {
    HttpDataService
} from "./services/http-data-service";

const httpClient = new HttpClient(
    import.meta.env.VITE_API_BASE_URL ?? ""
);

const dataService = new HttpDataService(
    httpClient
);

createRoot(
    document.getElementById("root")!
).render(
    <StrictMode>
        <DataServiceProvider dataService={dataService}>
            <App />
        </DataServiceProvider>
    </StrictMode>
);
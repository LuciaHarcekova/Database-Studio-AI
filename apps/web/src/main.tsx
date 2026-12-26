import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { MockDataService } from "./services/mock-data-service";

import "./index.css";

const dataService = new MockDataService();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App dataService={dataService} />
    </StrictMode>
);
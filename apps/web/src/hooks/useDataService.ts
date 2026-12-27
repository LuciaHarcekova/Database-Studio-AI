import { useContext } from "react";
import { DataServiceContext } from "../context/DataServiceContext";
import type { DataService } from "../services/data-service";

export function useDataService(): DataService {
    const context = useContext(DataServiceContext);

    if (!context) {
        throw new Error(
            "useDataService must be used within DataServiceProvider"
        );
    }

    return context;
}
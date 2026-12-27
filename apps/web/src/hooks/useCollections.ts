import { useCallback } from "react";

import { useDataService } from "./useDataService";
import { useAsyncData } from "./useAsyncData";

export function useCollections(
    databaseName: string | null
) {
    const dataService = useDataService();

    const fetchCollections = useCallback(() => {
        if (!databaseName) {
            throw new Error("No database selected");
        }

        return dataService.listCollections(databaseName);
    }, [dataService, databaseName]);

    return useAsyncData(
        databaseName ? fetchCollections : null
    );
}
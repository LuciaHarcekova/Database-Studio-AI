import { useCallback } from "react";

import { useDataService } from "./useDataService";
import { useAsyncData } from "./useAsyncData";

export function useDatabases() {
    const dataService = useDataService();

    const fetchDatabases = useCallback(
        () => dataService.listDatabases(),
        [dataService]
    );

    return useAsyncData(fetchDatabases);
}
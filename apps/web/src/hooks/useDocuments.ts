import { useCallback } from "react";

import { useDataService } from "./useDataService";
import { useAsyncData } from "./useAsyncData";

export function useDocuments(
    databaseName: string | null,
    collectionName: string | null
) {
    const dataService = useDataService();

    const fetchDocuments = useCallback(() => {
        if (!databaseName || !collectionName) {
            throw new Error("No collection selected");
        }

        return dataService.findDocuments(
            databaseName,
            collectionName
        );
    }, [
        dataService,
        databaseName,
        collectionName
    ]);

    return useAsyncData(
        databaseName && collectionName
            ? fetchDocuments
            : null
    );
}
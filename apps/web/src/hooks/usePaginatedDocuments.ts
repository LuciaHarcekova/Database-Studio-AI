import { useCallback } from "react";
import { useDataService } from "./useDataService";
import { useAsyncData } from "./useAsyncData";

export function usePaginatedDocuments(
    databaseName: string | null,
    collectionName: string | null,
    page: number,
    pageSize: number,
    revision: number
) {
    const dataService = useDataService();

    const fetchDocuments = useCallback(() => {
        if (!databaseName || !collectionName) {
            throw new Error("No collection selected");
        }

        return dataService.queryDocuments(
            databaseName,
            collectionName,
            { page, pageSize }
        );
    }, [
        dataService,
        databaseName,
        collectionName,
        page,
        pageSize,
        revision
    ]);

    return useAsyncData(
        databaseName && collectionName
            ? fetchDocuments
            : null
    );
}
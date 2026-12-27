import type { ReactNode } from "react";
import type { DataService } from "../services/data-service";
import { DataServiceContext } from "./DataServiceContext";

interface DataServiceProviderProps {
    dataService: DataService;
    children: ReactNode;
}

export function DataServiceProvider({
    dataService,
    children
}: DataServiceProviderProps) {
    return (
        <DataServiceContext.Provider value={dataService}>
            {children}
        </DataServiceContext.Provider>
    );
}
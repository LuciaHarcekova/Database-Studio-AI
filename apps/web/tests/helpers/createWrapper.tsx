import type { ReactNode } from "react";

import type { DataService } from "../../src/services/data-service";
import { DataServiceProvider } from "../../src/context/DataServiceProvider";

export function createWrapper(dataService: DataService) {
    return function Wrapper({
        children
    }: {
        children: ReactNode;
    }) {
        return (
            <DataServiceProvider dataService={dataService}>
                {children}
            </DataServiceProvider>
        );
    };
}
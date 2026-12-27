import { createContext } from "react";
import type { DataService } from "../services/data-service";

export const DataServiceContext =
    createContext<DataService | null>(null);
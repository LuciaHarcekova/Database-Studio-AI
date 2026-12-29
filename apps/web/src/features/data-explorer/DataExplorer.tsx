import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Workspace } from "./Workspace";

export function DataExplorer() {
    const [selectedDatabase, setSelectedDatabase] =
        useState<string | null>(null);

    const [selectedCollection, setSelectedCollection] =
        useState<string | null>(null);

    function handleSelectDatabase(name: string) {
        if (name === selectedDatabase) {
            return;
        }

        setSelectedDatabase(name);
        setSelectedCollection(null);
    }

    return (
        <div className="layout">
            <Sidebar
                selectedDatabase={selectedDatabase}
                selectedCollection={selectedCollection}
                onSelectDatabase={handleSelectDatabase}
                onSelectCollection={setSelectedCollection}
            />

            <Workspace
                selectedDatabase={selectedDatabase}
                selectedCollection={selectedCollection}
            />
            
        </div>
    );
}
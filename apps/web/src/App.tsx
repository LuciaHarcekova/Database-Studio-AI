import { useState } from "react";

import { DatabaseList } from "./components/DatabaseList";
import { CollectionList } from "./components/CollectionList";
import { DocumentList } from "./components/DocumentList";

import {
    databases,
    documentsByNamespace
} from "./data/mock-data";

import "./App.css";

function App() {
    const [selectedDatabase, setSelectedDatabase] =
        useState<string | null>(null);

    const [selectedCollection, setSelectedCollection] =
        useState<string | null>(null);

    const database = databases.find(
        db => db.name === selectedDatabase
    );

    const namespace =
        selectedDatabase && selectedCollection
            ? `${selectedDatabase}.${selectedCollection}`
            : null;

    const documents = namespace
        ? documentsByNamespace[namespace] ?? []
        : [];

    function handleDatabaseSelect(name: string) {
        setSelectedDatabase(name);
        setSelectedCollection(null);
    }

    return (
        <div className="app">
            <h1>Database Studio AI</h1>

            <div className="app-content">
                <aside className="sidebar">
                    <DatabaseList
                        databases={databases}
                        selectedDatabase={selectedDatabase}
                        onSelect={handleDatabaseSelect}
                    />

                    {database && (
                        <CollectionList
                            collections={database.collections}
                            selectedCollection={selectedCollection}
                            onSelect={setSelectedCollection}
                        />
                    )}
                </aside>

                <main className="workspace">
                    {namespace ? (
                        <>
                            <h2>{namespace}</h2>
                            <DocumentList documents={documents} />
                        </>
                    ) : (
                        <p>Select a collection to get started.</p>
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;
import { useState } from "react";

import { DatabaseList } from "./components/DatabaseList";
import { CollectionList } from "./components/CollectionList";
import { DocumentList } from "./components/DocumentList";

import { useDatabases } from "./hooks/useDatabases";
import { useCollections } from "./hooks/useCollections";
import { useDocuments } from "./hooks/useDocuments";

import "./App.css";

function App() {
    const [selectedDatabase, setSelectedDatabase] =
        useState<string | null>(null);

    const [selectedCollection, setSelectedCollection] =
        useState<string | null>(null);

    const databases = useDatabases();

    const collections = useCollections(
        selectedDatabase
    );

    const documents = useDocuments(
        selectedDatabase,
        selectedCollection
    );

    function handleDatabaseSelect(name: string) {
        if (name === selectedDatabase) {
            return;
        }

        setSelectedDatabase(name);
        setSelectedCollection(null);
    }

    return (
        <div className="app">
            <h1>Database Studio AI</h1>

            <div className="app-content">
                <aside className="sidebar">

                    {databases.status === "loading" && (
                        <p>Loading databases...</p>
                    )}

                    {databases.status === "error" && (
                        <p role="alert">{databases.error}</p>
                    )}

                    {databases.status === "success" && (
                        databases.data.length === 0 ? (
                            <p>No databases found.</p>
                        ) : (
                            <DatabaseList
                                databases={databases.data}
                                selectedDatabase={selectedDatabase}
                                onSelect={handleDatabaseSelect}
                            />
                        )
                    )}

                    {collections.status === "loading" && (
                        <p>Loading collections...</p>
                    )}

                    {collections.status === "error" && (
                        <p role="alert">{collections.error}</p>
                    )}

                    {collections.status === "success" && (
                        <CollectionList
                            collections={collections.data}
                            selectedCollection={selectedCollection}
                            onSelect={setSelectedCollection}
                        />
                    )}

                </aside>

                <main className="workspace">

                    {documents.status === "idle" ? (
                        <p>Select a collection to get started.</p>
                    ) : (
                        <>
                            <h2>
                                {selectedDatabase}.
                                {selectedCollection}
                            </h2>

                            {documents.status === "loading" && (
                                <p>Loading documents...</p>
                            )}

                            {documents.status === "error" && (
                                <p role="alert">
                                    {documents.error}
                                </p>
                            )}

                            {documents.status === "success" && (
                                <DocumentList
                                    documents={documents.data}
                                />
                            )}
                        </>
                    )}

                </main>
            </div>
        </div>
    );
}

export default App;
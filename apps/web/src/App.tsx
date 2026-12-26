import { useState, useEffect } from "react";

import { DatabaseList } from "./components/DatabaseList";
import type { DataService } from "./services/data-service";

import "./App.css";

interface AppProps {
    dataService: DataService;
}

function App({ dataService }: AppProps) {
    const [databases, setDatabases] =
        useState<string[]>([]);

    const [databasesLoading, setDatabasesLoading] =
        useState(true);

    const [databasesError, setDatabasesError] =
        useState<string | null>(null);

    const [selectedDatabase, setSelectedDatabase] =
        useState<string | null>(null);

    useEffect(() => {
        let ignore = false;

        async function loadDatabases() {
            setDatabasesLoading(true);
            setDatabasesError(null);

            try {
                const result =
                    await dataService.listDatabases();

                if (!ignore) {
                    setDatabases(result);
                }
            } catch (error) {
                if (!ignore) {
                    setDatabasesError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load databases"
                    );
                }
            } finally {
                if (!ignore) {
                    setDatabasesLoading(false);
                }
            }
        }

        void loadDatabases();

        return () => {
            ignore = true;
        };
    }, [dataService]);

    return (
        <div className="app">
            <h1>Database Studio AI</h1>

            <div className="app-content">
                <aside className="sidebar">
                    {databasesLoading ? (
                        <p>Loading databases...</p>
                    ) : databasesError ? (
                        <p role="alert">{databasesError}</p>
                    ) : databases.length === 0 ? (
                        <p>No databases found.</p>
                    ) : (
                        <DatabaseList
                            databases={databases}
                            selectedDatabase={selectedDatabase}
                            onSelect={setSelectedDatabase}
                        />
                    )}
                </aside>

                <main className="workspace">
                    <p>
                        Selected database:
                        {selectedDatabase ?? " None"}
                    </p>
                </main>
            </div>
        </div>
    );
}

export default App;
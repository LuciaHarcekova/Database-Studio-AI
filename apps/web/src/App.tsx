import { useState } from "react";
import "./App.css";

const databases = [
    {
        name: "admin",
        collections: ["system.version"]
    },
    {
        name: "config",
        collections: ["system.sessions"]
    },
    {
        name: "local",
        collections: ["startup_log"]
    },
    {
        name: "travel_db",
        collections: ["destinations", "trips", "users"]
    }
];

function App() {
    const [selectedDatabase, setSelectedDatabase] =
        useState<string | null>(null);

    const database = databases.find(
        db => db.name === selectedDatabase
    );

    return (
        <div>
            <h1>Database Studio AI</h1>

            <h2>Databases</h2>

            {databases.map(database => (
                <button
                    key={database.name}
                    onClick={() =>
                        setSelectedDatabase(database.name)
                    }
                >
                    {database.name}
                </button>
            ))}

            <p>
                Selected database: {selectedDatabase ?? "None"}
            </p>

            <h2>Collections</h2>

            <ul>
                {database?.collections.map(collection => (
                    <li key={collection}>{collection}</li>
                ))}
            </ul>
        </div>
    );
}

export default App;
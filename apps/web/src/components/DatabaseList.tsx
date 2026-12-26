import type { Database } from "../types/database";

interface DatabaseListProps {
    databases: Database[];
    selectedDatabase: string | null;
    onSelect: (name: string) => void;
}

export function DatabaseList({
    databases,
    selectedDatabase,
    onSelect
}: DatabaseListProps) {
    return (
        <div>
            <h2>Databases</h2>

            {databases.map(database => (
                <button
                    key={database.name}
                    aria-pressed={
                        selectedDatabase === database.name
                    }
                    onClick={() => onSelect(database.name)}
                >
                    {database.name}
                </button>
            ))}
        </div>
    );
}
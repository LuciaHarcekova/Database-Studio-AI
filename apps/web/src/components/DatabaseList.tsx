interface DatabaseListProps {
    databases: string[];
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
                    key={database}
                    aria-pressed={
                        selectedDatabase === database
                    }
                    onClick={() => onSelect(database)}
                >
                    {database}
                </button>
            ))}
        </div>
    );
}
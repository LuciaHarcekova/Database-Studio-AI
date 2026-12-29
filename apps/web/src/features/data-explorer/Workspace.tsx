import {
    DocumentManagement
} from "../document-management/DocumentManagement";

interface WorkspaceProps {
    selectedDatabase: string | null;
    selectedCollection: string | null;
}

export function Workspace({
    selectedDatabase,
    selectedCollection
}: WorkspaceProps) {
    return (
        <main className="workspace">
            {selectedDatabase && selectedCollection ? (
                <DocumentManagement
                    key={JSON.stringify([
                        selectedDatabase,
                        selectedCollection
                    ])}
                    databaseName={selectedDatabase}
                    collectionName={selectedCollection}
                />
            ) : (
                <p>Select a collection.</p>
            )}
        </main>
    );
}
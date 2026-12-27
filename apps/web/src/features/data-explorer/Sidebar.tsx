import { DatabaseList } from "../../components/DatabaseList";
import { CollectionList } from "../../components/CollectionList";
import { AsyncContent } from "../../components/common/AsyncContent";

import { useDatabases } from "../../hooks/useDatabases";
import { useCollections } from "../../hooks/useCollections";

interface SidebarProps {
    selectedDatabase: string | null;
    selectedCollection: string | null;
    onSelectDatabase: (name: string) => void;
    onSelectCollection: (name: string) => void;
}

export function Sidebar({
    selectedDatabase,
    selectedCollection,
    onSelectDatabase,
    onSelectCollection
}: SidebarProps) {
    const databases = useDatabases();

    const collections = useCollections(
        selectedDatabase
    );

    return (
        <aside className="sidebar">
            <AsyncContent
                state={databases}
                loadingMessage="Loading databases..."
            >
                {(data) => (
                    <DatabaseList
                        databases={data}
                        selectedDatabase={selectedDatabase}
                        onSelect={onSelectDatabase}
                    />
                )}
            </AsyncContent>

            <AsyncContent
                state={collections}
                loadingMessage="Loading collections..."
                idleMessage="Select a database."
            >
                {(data) => (
                    <CollectionList
                        collections={data}
                        selectedCollection={selectedCollection}
                        onSelect={onSelectCollection}
                    />
                )}
            </AsyncContent>
        </aside>
    );
}
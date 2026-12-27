import { DocumentList } from "../../components/DocumentList";
import { AsyncContent } from "../../components/common/AsyncContent";
import { useDocuments } from "../../hooks/useDocuments";

interface WorkspaceProps {
    selectedDatabase: string | null;
    selectedCollection: string | null;
}

export function Workspace({
    selectedDatabase,
    selectedCollection
}: WorkspaceProps) {
    const documents = useDocuments(
        selectedDatabase,
        selectedCollection
    );

    return (
        <main className="workspace">
            <AsyncContent
                state={documents}
                loadingMessage="Loading documents..."
                idleMessage="Select a collection."
            >
                {(data) => (
                    <DocumentList documents={data} />
                )}
            </AsyncContent>
        </main>
    );
}
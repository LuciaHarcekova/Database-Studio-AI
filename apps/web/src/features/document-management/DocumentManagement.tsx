import { useState } from "react";

import { useDataService } from "../../hooks/useDataService";
import { usePaginatedDocuments } from "../../hooks/usePaginatedDocuments";
import { useDocumentMutations } from "../../hooks/useDocumentMutations";

import { Pagination } from "../../components/Pagination";
import { DocumentEditor } from "../../components/DocumentEditor";
import { DocumentCard } from "../../components/DocumentCard";

import type {
    DatabaseDocument,
    DocumentInput
} from "../../types/database";

interface DocumentManagementProps {
    databaseName: string;
    collectionName: string;
}

type EditorState =
    | { mode: "insert" }
    | { mode: "edit"; document: DatabaseDocument }
    | null;

export function DocumentManagement({
    databaseName,
    collectionName
}: DocumentManagementProps) {
    const service = useDataService();

    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);
    const [editor, setEditor] = useState<EditorState>(null);

    const pageSize = 3;

    const query = usePaginatedDocuments(
        databaseName,
        collectionName,
        page,
        pageSize,
        revision
    );

    const { state, mutate } = useDocumentMutations();

    const pending = state.status === "pending";

    function refresh() {
        setRevision(previous => previous + 1);
    }

    async function saveDocument(document: DocumentInput) {
        if (!editor) {
            return;
        }

        const currentEditor = editor;

        const success = await mutate(() => {
            if (currentEditor.mode === "insert") {
                return service.insertDocument(
                    databaseName,
                    collectionName,
                    document
                );
            }

            return service.updateDocument(
                databaseName,
                collectionName,
                currentEditor.document._id,
                document
            );
        });

        if (success) {
            setEditor(null);
            refresh();
        }
    }

    async function deleteDocument(documentId: string) {
        if (pending) {
            return;
        }

        const confirmed = window.confirm(
            "Delete this document permanently?"
        );

        if (!confirmed) {
            return;
        }

        const success = await mutate(() =>
            service.deleteDocument(
                databaseName,
                collectionName,
                documentId
            )
        );

        if (success) {
            if (
                query.status === "success" &&
                query.data.documents.length === 1 &&
                page > 1
            ) {
                setPage(previous => previous - 1);
            }

            refresh();
        }
    }

    function getInitialDocument(): DocumentInput {
        if (editor?.mode === "edit") {
            const document = { ...editor.document };

            const fields: DocumentInput = document;
            delete fields._id;

            return fields;
        }

        return {};
    }

    return (
        <section>
            <h2>Documents</h2>

            <p>{databaseName}.{collectionName}</p>

            <button
                disabled={pending || editor !== null}
                onClick={() => setEditor({ mode: "insert" })}
            >
                Insert document
            </button>

            {state.status === "error" && (
                <p role="alert">{state.error}</p>
            )}

            {editor && (
                <DocumentEditor
                    key={
                        editor.mode === "edit"
                            ? editor.document._id
                            : "insert"
                    }
                    initialDocument={getInitialDocument()}
                    pending={pending}
                    onSave={saveDocument}
                    onCancel={() => setEditor(null)}
                />
            )}

            {query.status === "loading" && (
                <p>Loading documents...</p>
            )}

            {query.status === "error" && (
                <p role="alert">{query.error}</p>
            )}

            {query.status === "success" && (
                <>
                    {query.data.documents.length === 0 && (
                        <p>No documents found.</p>
                    )}

                    {query.data.documents.map(document => (
                        <div key={document._id}>
                            <DocumentCard document={document} />

                            <button
                                disabled={pending || editor !== null}
                                onClick={() => setEditor({
                                    mode: "edit",
                                    document
                                })}
                            >
                                Edit
                            </button>

                            <button
                                disabled={pending || editor !== null}
                                onClick={() =>
                                    void deleteDocument(document._id)
                                }
                            >
                                Delete
                            </button>
                        </div>
                    ))}

                    <Pagination
                        page={page}
                        totalPages={query.data.totalPages}
                        totalDocuments={query.data.totalDocuments}
                        hasNextPage={query.data.hasNextPage}
                        hasPreviousPage={query.data.hasPreviousPage}
                        disabled={pending || editor !== null}
                        onPageChange={setPage}
                    />
                </>
            )}
        </section>
    );
}
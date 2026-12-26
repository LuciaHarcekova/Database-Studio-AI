import type { DatabaseDocument } from "../types/database";
import { DocumentCard } from "./DocumentCard";

interface DocumentListProps {
    documents: DatabaseDocument[];
}

export function DocumentList({
    documents
}: DocumentListProps) {
    return (
        <section>
            <h2>Documents</h2>

            <p>{documents.length} documents</p>

            {documents.length === 0 ? (
                <p>No documents found.</p>
            ) : (
                documents.map(document => (
                    <DocumentCard
                        key={document._id}
                        document={document}
                    />
                ))
            )}
        </section>
    );
}
import type { DatabaseDocument } from "../types/database";

interface DocumentCardProps {
    document: DatabaseDocument;
}

export function DocumentCard({
    document
}: DocumentCardProps) {
    return (
        <article className="document-card">
            <pre>
                {JSON.stringify(document, null, 2)}
            </pre>
        </article>
    );
}
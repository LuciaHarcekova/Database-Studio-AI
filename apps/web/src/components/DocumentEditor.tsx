import { useState } from "react";
import type { FormEvent } from "react";

import type {
    DocumentInput
} from "../types/database";

interface DocumentEditorProps {
    initialDocument: DocumentInput;
    pending: boolean;
    onSave: (document: DocumentInput) => Promise<void>;
    onCancel: () => void;
}

export function DocumentEditor({
    initialDocument,
    pending,
    onSave,
    onCancel
}: DocumentEditorProps) {
    const [text, setText] = useState(
        JSON.stringify(initialDocument, null, 2)
    );

    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setError(null);

        try {
            const document: unknown = JSON.parse(text);

            if (
                typeof document !== "object" ||
                document === null ||
                Array.isArray(document)
            ) {
                throw new Error("Enter a JSON object");
            }

            if ("_id" in document) {
                throw new Error("_id cannot be edited");
            }

            await onSave(
                document as DocumentInput
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save document"
            );
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="document-json">
                Document JSON
            </label>

            <textarea
                id="document-json"
                value={text}
                onChange={event => setText(event.target.value)}
                rows={10}
                disabled={pending}
            />

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Save"}
            </button>

            <button
                type="button"
                disabled={pending}
                onClick={onCancel}
            >
                Cancel
            </button>
        </form>
    );
}
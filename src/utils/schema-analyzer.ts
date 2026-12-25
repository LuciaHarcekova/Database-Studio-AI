import {
    ObjectId,
    Decimal128,
    Long,
    Binary
} from "mongodb";

import type { Document } from "mongodb";

import type {
    SchemaField,
    SchemaFieldType
} from "../types/schema.js";

export function detectFieldType(
    value: unknown
): SchemaFieldType {
    if (value === null) return "null";
    if (value === undefined) return "undefined";

    if (value instanceof ObjectId) return "objectId";
    if (value instanceof Date) return "date";
    if (value instanceof Decimal128) return "decimal128";
    if (value instanceof Long) return "long";
    if (value instanceof Binary) return "binary";

    if (Array.isArray(value)) return "array";

    switch (typeof value) {
        case "string":
            return "string";
        case "number":
            return "number";
        case "boolean":
            return "boolean";
        case "object":
            return "object";
        default:
            return "unknown";
    }
}

interface FieldAccumulator {
    occurrences: number;
    types: Map<SchemaFieldType, number>;
}

export function analyzeDocuments(
    documents: Document[],
    maxDepth: number = 5
): SchemaField[] {
    if (
        !Number.isSafeInteger(maxDepth) ||
        maxDepth < 1 ||
        maxDepth > 10
    ) {
        throw new Error(
            "Max depth must be between 1 and 10"
        );
    }

    const fields = new Map<string, FieldAccumulator>();

    for (const document of documents) {
        visitDocument(
            document,
            fields,
            "",
            1,
            maxDepth
        );
    }

    return Array.from(fields.entries())
        .map(([path, field]) => ({
            path,
            occurrences: field.occurrences,
            missing: documents.length - field.occurrences,
            percentage:
                (field.occurrences / documents.length) * 100,
            types: Array.from(field.types.entries())
                .map(([type, count]) => ({
                    type,
                    count,
                    percentage:
                        (count / field.occurrences) * 100
                }))
        }))
        .sort((a, b) => a.path.localeCompare(b.path));
}

function visitDocument(
    document: Document,
    fields: Map<string, FieldAccumulator>,
    prefix: string,
    depth: number,
    maxDepth: number
): void {
    if (depth > maxDepth) {
        return;
    }

    for (const [key, value] of Object.entries(document)) {
        const path = prefix ? `${prefix}.${key}` : key;

        const type = detectFieldType(value);

        let field = fields.get(path);

        if (!field) {
            field = {
                occurrences: 0,
                types: new Map()
            };

            fields.set(path, field);
        }

        field.occurrences++;

        field.types.set(
            type,
            (field.types.get(type) ?? 0) + 1
        );

        if (type === "object" && depth < maxDepth) {
            visitDocument(
                value as Document,
                fields,
                path,
                depth + 1,
                maxDepth
            );
        }
    }
}
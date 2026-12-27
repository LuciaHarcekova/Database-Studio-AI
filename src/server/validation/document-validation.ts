import { ObjectId } from "mongodb";
import { HttpError } from "../errors/http-error.js";

export function parsePositiveInteger(
    value: unknown,
    fieldName: string,
    defaultValue: number,
    max = Number.MAX_SAFE_INTEGER
): number {
    if (value === undefined) {
        return defaultValue;
    }

    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value)
    ) {
        throw new HttpError(
            400,
            `${fieldName} must be a positive integer`
        );
    }

    const parsed = Number(value);

    if (
        !Number.isSafeInteger(parsed) ||
        parsed > max
    ) {
        throw new HttpError(
            400,
            `${fieldName} exceeds the allowed maximum`
        );
    }

    return parsed;
}

export function parseObjectId(
    value: string
): ObjectId {
    if (!/^[a-fA-F0-9]{24}$/.test(value)) {
        throw new HttpError(
            400,
            "Invalid document ID"
        );
    }

    return new ObjectId(value);
}

export function parseDocumentBody(
    value: unknown
): Record<string, unknown> {
    if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
    ) {
        throw new HttpError(
            400,
            "Document must be a JSON object"
        );
    }

    const document = value as Record<string, unknown>;

    if (Object.keys(document).length === 0) {
        throw new HttpError(
            400,
            "Document must not be empty"
        );
    }

    for (const key of Object.keys(document)) {
        if (
            key === "_id" ||
            key.startsWith("$") ||
            key.includes(".")
        ) {
            throw new HttpError(
                400,
                `Invalid document field: ${key}`
            );
        }
    }

    return document;
}

export function parseFilter(
    value: unknown
): Record<string, string | number | boolean | null> {
    if (value === undefined) {
        return {};
    }

    if (typeof value !== "string") {
        throw new HttpError(400, "Invalid filter");
    }

    let parsed: unknown;

    try {
        parsed = JSON.parse(value);
    } catch {
        throw new HttpError(
            400,
            "Filter must be valid JSON"
        );
    }

    if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
    ) {
        throw new HttpError(
            400,
            "Filter must be a JSON object"
        );
    }

    const entries = Object.entries(parsed);

    for (const [key, fieldValue] of entries) {
        if (
            key.startsWith("$") ||
            key.includes(".") ||
            (
                fieldValue !== null &&
                typeof fieldValue !== "string" &&
                typeof fieldValue !== "number" &&
                typeof fieldValue !== "boolean"
            )
        ) {
            throw new HttpError(
                400,
                "Only simple equality filters are supported"
            );
        }
    }

    return Object.fromEntries(entries);
}
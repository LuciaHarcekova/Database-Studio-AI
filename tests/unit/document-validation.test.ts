import { describe, it, expect } from "vitest";

import {
    parsePositiveInteger,
    parseObjectId,
    parseDocumentBody,
    parseFilter
} from "../../src/server/validation/document-validation.js";

import {
    HttpError
} from "../../src/server/errors/http-error.js";

describe("Document request validation", () => {
    it("uses the default pagination value", () => {
        expect(
            parsePositiveInteger(undefined, "page", 1)
        ).toBe(1);
    });

    it("parses a valid integer", () => {
        expect(
            parsePositiveInteger("10", "pageSize", 20, 100)
        ).toBe(10);
    });

    it.each([
        "0",
        "-1",
        "1.5",
        "10abc",
        "101",
        "NaN",
        "",
        ["10", "20"]
    ].map(value => ({ value })))(
        "rejects invalid page size $value",
        ({ value }) => {
            expect(() =>
                parsePositiveInteger(
                    value, "pageSize", 20, 100
                )
            ).toThrow(HttpError);
        }
    );

    it("parses a valid ObjectId", () => {
        const id = "507f1f77bcf86cd799439011";

        expect(
            parseObjectId(id).toHexString()
        ).toBe(id);
    });

    it("rejects an invalid ObjectId", () => {
        expect(() =>
            parseObjectId("invalid")
        ).toThrow(HttpError);
    });

    it("accepts a valid document", () => {
        const document = {
            city: "Dublin",
            visited: true
        };

        expect(
            parseDocumentBody(document)
        ).toEqual(document);
    });

    it.each([
        null,
        [],
        {},
        "invalid",
        { _id: "123" },
        { $set: { visited: true } },
        { "location.city": "Dublin" }
    ].map(value => ({ value })))(
        "rejects invalid document $value",
        ({ value }) => {
            expect(() =>
                parseDocumentBody(value)
            ).toThrow(HttpError);
        }
    );

    it("parses a valid equality filter", () => {
        expect(
            parseFilter('{"visited":true}')
        ).toEqual({
            visited: true
        });
    });

    it.each([
        "invalid",
        "[]",
        "null",
        '{"$where":"true"}',
        '{"city":{"$ne":null}}'
    ])("rejects invalid filter %j", (value) => {
        expect(() =>
            parseFilter(value)
        ).toThrow(HttpError);
    });
});
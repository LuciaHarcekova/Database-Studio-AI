import { describe, it, expect } from "vitest";
import { ObjectId, Decimal128, Long, Binary } from "mongodb";

import {
    detectFieldType,
    analyzeDocuments
} from "../../src/utils/schema-analyzer.js";

describe("detectFieldType", () => {
    it.each([
        ["Dublin", "string"],
        [100, "number"],
        [true, "boolean"],
        [null, "null"],
        [undefined, "undefined"],
        [[1, 2, 3], "array"],
        [{ city: "Dublin" }, "object"],
        [new Date(), "date"],
        [new ObjectId(), "objectId"],
        [Decimal128.fromString("12.50"), "decimal128"],
        [Long.fromNumber(100), "long"],
        [new Binary(new Uint8Array([104, 101, 108, 108, 111])), "binary"]
    ])("should detect %s as %s", (value, expected) => {
        expect(detectFieldType(value)).toBe(expected);
    });
});

describe("analyzeDocuments", () => {
    it("should handle empty documents", () => {
        expect(analyzeDocuments([])).toEqual([]);
    });

    it("should calculate field frequency", () => {
        const documents = [
            { city: "Dublin", population: 590000 },
            { city: "Paris", population: 2100000 },
            { city: "Tokyo" }
        ];

        const result = analyzeDocuments(documents);

        const population = result.find(
            field => field.path === "population"
        );

        expect(population?.occurrences).toBe(2);
        expect(population?.missing).toBe(1);
        expect(population?.percentage).toBeCloseTo(66.67);
    });

    it("should detect mixed field types", () => {
        const documents = [
            { population: 590000 },
            { population: "2100000" }
        ];

        const result = analyzeDocuments(documents);

        expect(result[0].types).toEqual(
            expect.arrayContaining([
                {
                    type: "number",
                    count: 1,
                    percentage: 50
                },
                {
                    type: "string",
                    count: 1,
                    percentage: 50
                }
            ])
        );
    });

    it("should discover nested fields", () => {
        const documents = [
            {
                location: {
                    country: "Ireland",
                    coordinates: {
                        lat: 53.35,
                        lng: -6.26
                    }
                }
            }
        ];

        const result = analyzeDocuments(documents);

        const paths = result.map(field => field.path);

        expect(paths).toContain("location");
        expect(paths).toContain("location.country");
        expect(paths).toContain("location.coordinates");
        expect(paths).toContain("location.coordinates.lat");
        expect(paths).toContain("location.coordinates.lng");
    });

    it("should respect maximum depth", () => {
        const documents = [
            {
                location: {
                    country: "Ireland"
                }
            }
        ];

        const result = analyzeDocuments(documents, 1);

        const paths = result.map(field => field.path);

        expect(paths).toContain("location");
        expect(paths).not.toContain("location.country");
    });
});
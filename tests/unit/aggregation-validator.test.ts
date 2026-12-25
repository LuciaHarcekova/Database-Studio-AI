import { describe, it, expect } from "vitest";

import {
    validatePipeline
} from "../../src/utils/aggregation-validator.js";

describe("validatePipeline", () => {
    it("should accept an empty pipeline", () => {
        expect(() =>
            validatePipeline([])
        ).not.toThrow();
    });

    it("should reject write operations", () => {
        expect(() =>
            validatePipeline([
                { $out: "destinations" }
            ])
        ).toThrow("Unsupported aggregation stage");
    });

    it("should accept multiple valid stages", () => {
        expect(() =>
            validatePipeline([
                { $match: { visited: true } },
                { $sort: { city: 1 } },
                { $limit: 10 }
            ])
        ).not.toThrow();
    });

    it.each(["$merge", "$unknown"])(
        "should reject unsupported stage %s",
        (stage) => {
            expect(() =>
                validatePipeline([
                    { [stage]: "destinations" }
                ])
            ).toThrow("Unsupported aggregation stage");
        }
    );

    it("should reject an empty stage", () => {
        expect(() =>
            validatePipeline([{}])
        ).toThrow("Each stage must contain exactly one operator");
    });

    it("should reject multiple operators in one stage", () => {
        expect(() =>
            validatePipeline([
                { $match: {}, $limit: 10 }
            ])
        ).toThrow("Each stage must contain exactly one operator");
    });

    it("should reject more than 50 stages", () => {
        const pipeline = Array.from(
            { length: 51 },
            () => ({ $match: {} })
        );

        expect(() =>
            validatePipeline(pipeline)
        ).toThrow("Pipeline contains too many stages");
    });

    it("should accept exactly 50 stages", () => {
        const pipeline = Array.from(
            { length: 50 },
            () => ({ $match: {} })
        );

        expect(() =>
            validatePipeline(pipeline)
        ).not.toThrow();
    });
});
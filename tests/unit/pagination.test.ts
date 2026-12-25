import { describe, expect, it } from "vitest";

import {
    validatePagination,
    calculateSkip,
    calculateTotalPages
} from "../../src/utils/pagination.js";

describe("calculateSkip", () => {
    it.each([
        [1, 20, 0],
        [2, 20, 20],
        [3, 20, 40],
        [5, 10, 40]
    ])("page %i with size %i should skip %i documents",
        (page, pageSize, expected) => {
            expect(calculateSkip(page, pageSize)
            ).toBe(expected);
        }
    );
});

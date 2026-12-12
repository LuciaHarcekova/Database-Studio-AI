export function validatePagination(
    page: number,
    pageSize: number
): void {
    if (!Number.isSafeInteger(page) || page < 1) {
        throw new Error("Page must be a positive integer");
    }

    if (!Number.isSafeInteger(pageSize) ||
        pageSize < 1 || pageSize > 100) {
        throw new Error("Page size must be between 1 and 100");
    }
}

export function calculateSkip(
    page: number,
    pageSize: number
): number {
    validatePagination(page, pageSize);

    const skip = (page - 1) * pageSize;

    if (!Number.isSafeInteger(skip)) {
        throw new Error("Pagination offset is too large");
    }

    return skip;
}

export function calculateTotalPages(
    totalDocuments: number,
    pageSize: number
): number {
    validatePagination(1, pageSize);

    if (!Number.isSafeInteger(totalDocuments) ||
        totalDocuments < 0) {
        throw new Error("Invalid document count");
    }

    return Math.ceil(totalDocuments / pageSize);
}
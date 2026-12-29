interface PaginationProps {
    page: number;
    totalPages: number;
    totalDocuments: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    disabled?: boolean;
    onPageChange: (page: number) => void;
}

export function Pagination({
    page,
    totalPages,
    totalDocuments,
    hasNextPage,
    hasPreviousPage,
    disabled = false,
    onPageChange
}: PaginationProps) {
    return (
        <nav aria-label="Document pagination">
            <button
                disabled={disabled || !hasPreviousPage}
                onClick={() => onPageChange(page - 1)}
            >
                Previous
            </button>

            <span>
                Page {page} of {Math.max(1, totalPages)}
            </span>

            <button
                disabled={disabled || !hasNextPage}
                onClick={() => onPageChange(page + 1)}
            >
                Next
            </button>

            <span>{totalDocuments} total documents</span>
        </nav>
    );
}
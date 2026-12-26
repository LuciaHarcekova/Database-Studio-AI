interface CollectionListProps {
    collections: string[];
    selectedCollection: string | null;
    onSelect: (name: string) => void;
}

export function CollectionList({
    collections,
    selectedCollection,
    onSelect
}: CollectionListProps) {
    return (
        <div>
            <h2>Collections</h2>

            {collections.length === 0 ? (
                <p>No collections found.</p>
            ) : (
                collections.map(collection => (
                    <button
                        key={collection}
                        aria-pressed={
                            selectedCollection === collection
                        }
                        onClick={() => onSelect(collection)}
                    >
                        {collection}
                    </button>
                ))
            )}
        </div>
    );
}
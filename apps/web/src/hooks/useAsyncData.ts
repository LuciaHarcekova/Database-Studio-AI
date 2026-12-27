import { useEffect, useState } from "react";

export type AsyncState<T> =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; error: string };

export function useAsyncData<T>(
    fetchData: (() => Promise<T>) | null
): AsyncState<T> {

    const [result, setResult] = useState<{
        request: (() => Promise<T>) | null;
        state: AsyncState<T>;
    }>({
        request: null,
        state: { status: "idle" }
    });

    useEffect(() => {
        if (!fetchData) {
            return;
        }

        let ignore = false;

        async function loadData(
            request: () => Promise<T>
        ) {
            try {
                const data = await request();

                if (!ignore) {
                    setResult({
                        request,
                        state: {
                            status: "success",
                            data
                        }
                    });
                }
            } catch (error) {
                if (!ignore) {
                    setResult({
                        request,
                        state: {
                            status: "error",
                            error: error instanceof Error
                                ? error.message
                                : "Failed to fetch data"
                        }
                    });
                }
            }
        }

        void loadData(fetchData);

        return () => {
            ignore = true;
        };
    }, [fetchData]);

    if (!fetchData) {
        return { status: "idle" };
    }

    if (result.request !== fetchData) {
        return { status: "loading" };
    }

    return result.state;
}
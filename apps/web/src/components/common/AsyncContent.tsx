import type { ReactNode } from "react";
import type { AsyncState } from "../../hooks/useAsyncData";

import { LoadingState } from "./LoadingState";
import { ErrorState } from "./ErrorState";
import { EmptyState } from "./EmptyState";

interface AsyncContentProps<T> {
    state: AsyncState<T>;
    loadingMessage?: string;
    idleMessage?: string;
    children: (data: T) => ReactNode;
}

export function AsyncContent<T>({
    state,
    loadingMessage = "Loading...",
    idleMessage,
    children
}: AsyncContentProps<T>) {
    switch (state.status) {
        case "idle":
            return idleMessage
                ? <EmptyState message={idleMessage} />
                : null;

        case "loading":
            return (
                <LoadingState message={loadingMessage} />
            );

        case "error":
            return (
                <ErrorState message={state.error} />
            );

        case "success":
            return <>{children(state.data)}</>;
    }
}
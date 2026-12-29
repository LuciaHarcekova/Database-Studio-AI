import { useRef, useState } from "react";

type MutationState =
    | { status: "idle" }
    | { status: "pending" }
    | { status: "success" }
    | { status: "error"; error: string };

export function useDocumentMutations() {
    const [state, setState] = useState<MutationState>({
        status: "idle"
    });

    const pending = useRef(false);

    async function mutate(
        operation: () => Promise<void>
    ): Promise<boolean> {
        if (pending.current) {
            return false;
        }

        pending.current = true;
        setState({ status: "pending" });

        try {
            await operation();

            setState({ status: "success" });

            return true;
        } catch (error) {
            setState({
                status: "error",
                error: error instanceof Error
                    ? error.message
                    : "Mutation failed"
            });

            return false;
        } finally {
            pending.current = false;
        }
    }

    return {
        state,
        mutate
    };
}
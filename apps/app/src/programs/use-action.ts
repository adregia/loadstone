import { useState, useTransition } from "react";
import { NotUtf8Error } from "./program-text";

export function useAction() {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<string>();
    function run(action: () => Promise<void>) {
        if (pending) return;
        startTransition(async () => {
            setError(undefined);
            try {
                await action();
            } catch (reason) {
                console.warn("The program store didn't change.", reason);
                setError(explain(reason));
            }
        });
    }
    return { error, run };
}

function explain(reason: unknown): string {
    return reason instanceof NotUtf8Error
        ? "That file isn’t UTF-8 text, so it wasn’t imported."
        : "Loadstone couldn’t do that. Your programs haven’t changed.";
}

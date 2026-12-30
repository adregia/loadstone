import { Text } from "@loadstone/ui";
import type { SaveStatus } from "../program-store";
import { saveLabel } from "../save-label";
import { useNow } from "../use-now";
import { ErrorMessage } from "./error-message";

export function SaveIndicator({ save }: { save: SaveStatus }) {
    const now = useNow();
    return (
        <>
            <NotSavedAlert save={save} />
            {save.status !== "failed" && (
                <Text className="text-body-sm text-muted-foreground">{saveLabel(save, now)}</Text>
            )}
        </>
    );
}

/** Shows only a failed save. */
export function NotSavedAlert({ save }: { save: SaveStatus }) {
    return <ErrorMessage message={save.status === "failed" ? "Not saved" : undefined} />;
}

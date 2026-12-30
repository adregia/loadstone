import { formatDate, formatTimeAgo } from "../format";
import type { SaveStatus } from "./program-store";

const minute = 60_000;
export function saveLabel(save: SaveStatus, now: number): string {
    switch (save.status) {
        case "saving":
            return "Saving…";
        case "failed":
            return "Not saved";
        case "saved":
            return savedLabel(save.at, now);
    }
}

function savedLabel(at: number, now: number): string {
    const minutes = Math.floor((now - at) / minute);
    if (minutes < 1) return "Saved just now";
    if (minutes < 60) return `Saved ${formatTimeAgo(minutes, "minute")}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Saved ${formatTimeAgo(hours, "hour")}`;
    return `Saved ${formatDate(at)}`;
}

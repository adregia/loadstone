import { expect, test } from "vitest";
import { saveLabel } from "./save-label";

const at = Date.UTC(2026, 11, 12, 12);
const minutes = (count: number) => at + count * 60_000;

test.each([
    ["Saved just now", minutes(0)],
    ["Saved just now", minutes(0.9)],
    ["Saved just now", minutes(-5)],
    ["Saved 1 minute ago", minutes(1)],
    ["Saved 5 minutes ago", minutes(5.5)],
    ["Saved 59 minutes ago", minutes(59)],
    ["Saved 1 hour ago", minutes(60)],
    ["Saved 23 hours ago", minutes(24 * 60 - 1)],
    ["Saved 12 Dec 2026", minutes(24 * 60)],
])("says %s", (label, now) => {
    expect(saveLabel({ status: "saved", at }, now)).toBe(label);
});

test("says when a program isn't saved", () => {
    expect(saveLabel({ status: "saving" }, at)).toBe("Saving…");
    expect(saveLabel({ status: "failed" }, at)).toBe("Not saved");
});

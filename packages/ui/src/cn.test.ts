import { expect, test } from "vitest";
import { cn } from "./cn";

test.each([
    [
        "a type token replaces another, and a color replaces a color",
        "text-body-md text-foreground",
        "text-title-md text-teal",
        "text-title-md text-teal",
    ],
    [
        "a type token drops earlier adjustments",
        "text-body-md font-semibold leading-8",
        "text-code-sm",
        "text-code-sm",
    ],
    [
        "a weight adjusts a type token",
        "text-body-md",
        "font-semibold",
        "text-body-md font-semibold",
    ],
    ["the gradient leaves the color behind it", "bg-card", "bg-brand", "bg-card bg-brand"],
])("%s", (_, base, override, expected) => {
    expect(cn(base, override)).toBe(expected);
});

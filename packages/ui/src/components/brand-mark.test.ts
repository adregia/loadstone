import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (path: string) => readFileSync(`${import.meta.dirname}/${path}`, "utf8");

function values(source: string, attribute: string) {
    return [...source.matchAll(new RegExp(`\\b${attribute}="([^"]+)"`, "g"))].map(
        ([, value]) => value,
    );
}

test("the brand mark draws the icon in `docs/images`", () => {
    const icon = read("../../../../docs/images/loadstone-icon.svg");
    const mark = read("./brand-mark.tsx");
    expect(values(mark, "d")).toEqual(values(icon, "d"));
    expect(values(mark, "stopColor")).toEqual(values(icon, "stop-color"));
    expect(values(mark, "offset")).toEqual(values(icon, "offset"));
});

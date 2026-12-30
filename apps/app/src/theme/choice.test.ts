import { expect, test } from "vitest";
import { parseThemeChoice, toggled } from "./choice";

test("a stored light or dark is the user's choice", () => {
    expect(parseThemeChoice("light")).toBe("light");
    expect(parseThemeChoice("dark")).toBe("dark");
});

test.each([null, "", "system", "Dark", '"dark"'])("a stored %j is no choice", (stored) => {
    expect(parseThemeChoice(stored)).toBeUndefined();
});

test("the toggle chooses the scheme that isn't showing", () => {
    expect(toggled("light")).toBe("dark");
    expect(toggled("dark")).toBe("light");
});

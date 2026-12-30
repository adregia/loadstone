import { expect, test } from "vitest";
import { programTitle } from "./program-text";
import { starters } from "./starters";

const samples = starters.filter(({ text }) => text !== "");

test.each(samples)("$title makes a program with that title", ({ title, text }) => {
    expect(programTitle(text)).toBe(title);
});

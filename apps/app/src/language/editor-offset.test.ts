import { expect, test } from "vitest";
import { editorOffset } from "./editor-offset";
import { loadLanguage } from "./language";

test.each([
    {
        name: "a character outside the Basic Multilingual Plane counts as two",
        text: "# Deload 🏔\n## Legs\nStep Up / 🏔 3x12\n",
        offset: 30,
        rest: "🏔 3x12\n",
    },
    {
        name: "a CRLF counts as one",
        text: "# Deload\r\n## Legs\r\nStep Up / [3x12]\r\n",
        offset: 27,
        rest: "[3x12]\n",
    },
    {
        name: "a CR on its own doesn't end a line of the program",
        text: "# Deload\n## Legs\n// Slow\rdown\nStep Up / [3x12]\n",
        offset: 40,
        rest: "[3x12]\n",
    },
    {
        name: "a position can be at the end of a line",
        text: "# Deload\r\n## Legs\r\nStep Up / 3x\r\nSled Drag / 3x12\r\n",
        offset: 29,
        rest: "\nSled Drag / 3x12\n",
    },
    {
        name: "a position can be on the first line",
        text: "## Legs\n",
        offset: 0,
        rest: "## Legs\n",
    },
])("$name", async ({ text, offset, rest }) => {
    const { parse } = await loadLanguage();
    const [error] = parse(text).errors;
    if (!error) throw new Error("The program has no error.");
    expect(editorOffset(text, error)).toBe(offset);

    // CodeMirror splits the text at each of these, and joins the lines with LF.
    const inEditor = text.replace(/\r\n?/g, "\n");
    expect(inEditor.slice(offset)).toBe(rest);
});

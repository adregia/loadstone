import { expect, test } from "vitest";
import { decodeProgram, NotUtf8Error, programFile, programTitle, withTitle } from "./program-text";

test.each([
    ["LF", "---\ntitle: Spring Block\n---\n# Week 1\n", "Spring Block"],
    ["CRLF", "---\r\ntitle: Spring Block\r\n---\r\n# Week 1\r\n", "Spring Block"],
    ["spaces and tabs after the fences", "--- \t\ntitle: Spring Block\n---\t \n", "Spring Block"],
    ["a closing fence at the end", "---\ntitle: Spring Block\n---", "Spring Block"],
    ["other keys first", "---\nauthor: Sam\ntitle: Spring Block\n---\n", "Spring Block"],
    ["no space after the colon", "---\ntitle:Spring Block\n---\n", "Spring Block"],
    ["a colon in the title", "---\ntitle: Spring: Block\n---\n", "Spring: Block"],
    ["double quotes", '---\ntitle: "Spring Block"\n---\n', "Spring Block"],
    ["single quotes", "---\ntitle: ' Spring Block '\n---\n", "Spring Block"],
    ["only one pair of quotes removed", `---\ntitle: "'Spring'"\n---\n`, "'Spring'"],
    ["quotes that don't match", `---\ntitle: "Spring'\n---\n`, `"Spring'`],
    ["a lone quote", '---\ntitle: "\n---\n', '"'],
    ["letters outside ASCII", "---\ntitle: Força Máxima 力\n---\n", "Força Máxima 力"],
])("reads the title with %s", (_, text, title) => {
    expect(programTitle(text)).toBe(title);
});

test.each([
    ["an empty program", ""],
    ["no front matter", "# Week 1\ntitle: Spring Block\n"],
    ["no closing fence", "---\ntitle: Spring Block\n# Week 1\n"],
    ["a blank line before the front matter", "\n---\ntitle: Spring Block\n---\n"],
    ["a byte order mark before the front matter", "\uFEFF---\ntitle: Spring Block\n---\n"],
    ["an indented fence", " ---\ntitle: Spring Block\n---\n"],
    ["a fence of four dashes", "----\ntitle: Spring Block\n----\n"],
    ["text after the fence", "--- x\ntitle: Spring Block\n---\n"],
    ["a title after the front matter", "---\n---\ntitle: Spring Block\n---\n"],
    ["no title", "---\nauthor: Sam\n---\n"],
    ["an indented title", "---\nmeta:\n  title: Spring Block\n---\n"],
    ["an empty title", "---\ntitle:  \n---\n"],
    ["an empty title in quotes", '---\ntitle: ""\n---\n'],
])("is untitled with %s", (_, text) => {
    expect(programTitle(text)).toBe("Untitled program");
});

test.each([
    ["Four-Day Strength Block", "four-day-strength-block.wkl"],
    ["Upper / Lower (v2)!", "upper-lower-v2.wkl"],
    ["Força Máxima 力", "força-máxima-力.wkl"],
    ["../../etc/passwd", "etc-passwd.wkl"],
    ["!!!", "untitled-program.wkl"],
    ["", "untitled-program.wkl"],
])("the program %j exports as %s", (title, name) => {
    expect(programFile(`---\ntitle: ${title}\n---\n`).name).toBe(name);
});

test("a file that's imported and exported keeps its bytes", async () => {
    const bytes = new Uint8Array([
        ...[0xef, 0xbb, 0xbf],
        ...[0x41, 0x0d, 0x0a, 0x00, 0x42, 0x0a],
        ...[0xc3, 0xa9, 0xf0, 0x9f, 0x8f, 0x8b],
    ]);
    const exported = programFile(decodeProgram(bytes));
    expect(new Uint8Array(await exported.arrayBuffer())).toEqual(bytes);
});

test("a file that isn't UTF-8 is refused", () => {
    expect(() => decodeProgram(new Uint8Array([0x41, 0xff, 0xfe]))).toThrow(NotUtf8Error);
});

test.each([
    ["an empty program", "", "---\ntitle: New\n---\n"],
    ["no front matter", "# Week 1\n", "---\ntitle: New\n---\n# Week 1\n"],
    ["no front matter and CRLF", "# A\r\n", "---\r\ntitle: New\r\n---\r\n# A\r\n"],
    ["a byte order mark", "\uFEFF# Week 1\n", "---\ntitle: New\n---\n# Week 1\n"],
    ["a title", "---\na: 1\ntitle:  'Old' \nb: 2\n---\n", "---\na: 1\ntitle: New\nb: 2\n---\n"],
    ["a title and CRLF", "---\r\ntitle: Old\r\n---\r\nx", "---\r\ntitle: New\r\n---\r\nx"],
    ["mixed line breaks", "---\ntitle: Old\r\n---\nx\r\n", "---\ntitle: New\r\n---\nx\r\n"],
    ["other keys only", "---\nauthor: Sam\n---\n", "---\ntitle: New\nauthor: Sam\n---\n"],
    ["empty front matter", "---\r\n---", "---\r\ntitle: New\r\n---"],
    ["a title only in the body", "---\n---\ntitle: x\n", "---\ntitle: New\n---\ntitle: x\n"],
])("names a program with %s", (_, text, named) => {
    expect(withTitle(text, "New")).toBe(named);
});

test.each([
    ["Spring: Block", "Spring: Block"],
    ["  Spring \n Block ", "Spring Block"],
    [`"Spring"`, `"Spring"`],
    ["'Spring'", "'Spring'"],
    [`"`, `"`],
    ["---", "---"],
    ["$& $1", "$& $1"],
])("the name %j reads back as %j", (name, title) => {
    expect(programTitle(withTitle("---\ntitle: Old\n---\n", name))).toBe(title);
});

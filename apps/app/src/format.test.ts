import { expect, test } from "vitest";
import { formatFileSize } from "./format";

test.each([
    [0, "0 bytes"],
    [1, "1 byte"],
    [999, "999 bytes"],
    [1000, "1 kB"],
    [1540, "1.5 kB"],
    [1_234_560, "1,234.6 kB"],
])("formats a file of %d bytes as %s", (size, formatted) => {
    expect(formatFileSize(size)).toBe(formatted);
});

import type { Diagnostic } from "./language";

/**
 * Converts a position in `text` to an offset in a CodeMirror document of the same text.
 *
 * Workload ends a line at LF or CRLF, and CodeMirror counts either one as a single character. The
 * offset is therefore not an index into `text` when `text` has CRLF line endings.
 */
export function editorOffset(
    text: string,
    { line, column }: Pick<Diagnostic, "line" | "column">,
): number {
    const linesBefore = text.split(/\r?\n/).slice(0, line - 1);
    return linesBefore.reduce((offset, { length }) => offset + length + 1, column);
}

const untitledProgram = "Untitled program";

export class NotUtf8Error extends Error {}

export function encodeProgram(text: string): Uint8Array<ArrayBuffer> {
    return new TextEncoder().encode(text);
}

/** Keeps a leading byte order mark, so encoding the text again gives the same bytes. */
export function decodeProgram(bytes: Uint8Array): string {
    try {
        return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch (cause) {
        throw new NotUtf8Error("The program isn't UTF-8 text.", { cause });
    }
}

export function programTitle(text: string): string {
    const line = frontMatter(text).find((candidate) => candidate.startsWith("title:"));
    const value = line?.slice("title:".length).trim() ?? "";
    const unquoted = /^(["'])([^]*)\1$/.exec(value)?.[2]?.trim() ?? value;
    return unquoted || untitledProgram;
}

export function withTitle(text: string, title: string): string {
    // Front matter counts only at the very start, so it can't follow a byte order mark.
    const source = text.replace(/^\uFEFF/, "");
    const entry = `title: ${quoteIfNeeded(title.trim().replace(/\s+/g, " "))}`;
    const end = closingFence(source);
    if (end === -1) {
        const lineBreak = /\r?\n/.exec(source)?.[0] ?? "\n";
        return ["---", entry, "---", source].join(lineBreak);
    }
    const lines = source.split("\n");
    const existing = lines.slice(0, end).findIndex((line) => line.startsWith("title:"));
    const replaced = lines[existing] ?? lines[0];
    const line = replaced?.endsWith("\r") ? `${entry}\r` : entry;
    if (existing === -1) lines.splice(1, 0, line);
    else lines[existing] = line;
    return lines.join("\n");
}

function quoteIfNeeded(title: string): string {
    return /^(["']).*\1$/.test(title) ? `"${title}"` : title;
}

function frontMatter(text: string): string[] {
    return text.split(/\r?\n/).slice(1, Math.max(1, closingFence(text)));
}

/**
 * The index of the line that ends the front matter, or -1 if there is none, by the rules in
 * section 2.1 of the Workload specification.
 */
function closingFence(text: string): number {
    const fence = /^---[ \t]*$/;
    const [first = "", ...rest] = text.split(/\r?\n/);
    const end = rest.findIndex((line) => fence.test(line));
    return fence.test(first) && end !== -1 ? end + 1 : -1;
}

export function programFile(text: string): File {
    // Browsers add an extension of their own to types they know, such as text.
    return new File([encodeProgram(text)], fileName(text), { type: "application/octet-stream" });
}

function fileName(text: string): string {
    const name = programTitle(text)
        .toLowerCase()
        .replace(/[^\p{L}\p{Nd}]+/gu, "-")
        .replace(/^-|-$/g, "");
    return `${name || "untitled-program"}.wkl`;
}

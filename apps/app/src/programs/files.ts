import { decodeProgram } from "./program-text";

export function pickFile(onPick: (file: File) => void) {
    // A new input each time, because an input doesn't report the same file twice.
    const input = document.createElement("input");
    input.type = "file";
    input.hidden = true;
    input.addEventListener("change", () => {
        input.remove();
        const file = input.files?.[0];
        if (file) onPick(file);
    });
    input.addEventListener("cancel", () => {
        input.remove();
    });
    // iOS can ignore an input that isn't in the document.
    document.body.append(input);
    input.click();
}

export async function readProgram(file: File): Promise<string> {
    return decodeProgram(new Uint8Array(await file.arrayBuffer()));
}

export function downloadFile(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 60_000);
}

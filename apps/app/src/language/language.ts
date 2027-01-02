import init, { format, parse, resolve, writeBack } from "workload-uniffi";
import wasmUrl from "workload-uniffi/workload_uniffi_bg.wasm";

export type * from "workload-uniffi";

const language = { format, parse, resolve, writeBack };

let loaded: Promise<typeof language> | undefined;

/**
 * Loads Workload and returns its functions, which would throw if they were called any earlier.
 *
 * Every caller gets the same promise, so a component can pass it to React's `use`. After a failure,
 * the next call tries again.
 */
export function loadLanguage(): Promise<typeof language> {
    loaded ??= load().catch((error: unknown) => {
        loaded = undefined;
        throw error;
    });
    return loaded;
}

async function load() {
    await init(wasmUrl);
    return language;
}

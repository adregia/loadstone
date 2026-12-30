import { parseThemeChoice, type ThemeChoice, themeKey } from "./choice";

// Browsers throw on any use of `localStorage` when the user blocks site data. The toggle would still work in that case
// but its choice won't be persisted.

export function readThemeChoice(): ThemeChoice | undefined {
    try {
        return parseThemeChoice(localStorage.getItem(themeKey));
    } catch {
        return undefined;
    }
}

export function storeThemeChoice(choice: ThemeChoice) {
    try {
        localStorage.setItem(themeKey, choice);
    } catch {}
}

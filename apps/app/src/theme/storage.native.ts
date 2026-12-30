import Storage from "expo-sqlite/kv-store";
import { parseThemeChoice, type ThemeChoice, themeKey } from "./choice";

export function readThemeChoice(): ThemeChoice | undefined {
    return parseThemeChoice(Storage.getItemSync(themeKey));
}

export function storeThemeChoice(choice: ThemeChoice) {
    Storage.setItemSync(themeKey, choice);
}

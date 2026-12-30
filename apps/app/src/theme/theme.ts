import { colorScheme } from "nativewind";
import { Appearance, Platform } from "react-native";
import { themeChoices, themeKey, toggled } from "./choice";
import { readThemeChoice, storeThemeChoice } from "./storage";

export const showThemeBeforePaint = `
let choice;
try {
    choice = localStorage.getItem(${JSON.stringify(themeKey)});
} catch {}
const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const theme = ${JSON.stringify(themeChoices)}.includes(choice) ? choice : system;
document.documentElement.classList.toggle("dark", theme === "dark");
`;

export function startTheme() {
    if (Platform.OS === "web") keepFollowingSystem();
    else colorScheme.set(readThemeChoice() ?? "system");
}

function keepFollowingSystem() {
    // On Web, NativeWind's "system" is always light, so this follows the system instead.
    Appearance.addChangeListener(({ colorScheme: system }) => {
        if (!readThemeChoice()) colorScheme.set(system === "dark" ? "dark" : "light");
    });
}

export function toggleTheme() {
    const choice = toggled(colorScheme.get());
    storeThemeChoice(choice);
    colorScheme.set(choice);
}

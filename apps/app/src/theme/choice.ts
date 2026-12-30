export const themeChoices = ["light", "dark"] as const;

export type ThemeChoice = (typeof themeChoices)[number];

export const themeKey = "theme";

export function parseThemeChoice(stored: string | null): ThemeChoice | undefined {
    return themeChoices.find((choice) => choice === stored);
}

export function toggled(showing: ThemeChoice): ThemeChoice {
    return showing === "dark" ? "light" : "dark";
}

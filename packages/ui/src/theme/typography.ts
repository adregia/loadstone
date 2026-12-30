export const fontFamilies = {
    normal: "DMSans_400Regular",
    medium: "DMSans_500Medium",
    semibold: "DMSans_600SemiBold",
    bold: "DMSans_700Bold",
    brand: "SpaceGrotesk_700Bold",
    mono: "MapleMono_500Medium",
} as const;

interface TypeStyle {
    font: keyof typeof fontFamilies;
    size: number;
    lineHeight: number;
    letterSpacing: number;
}

export const typeScale = {
    "brand-wordmark": { font: "brand", size: 24, lineHeight: 24, letterSpacing: -0.72 },
    "brand-wordmark-sm": { font: "brand", size: 18, lineHeight: 18, letterSpacing: -0.54 },
    "display-lg": { font: "bold", size: 36, lineHeight: 44, letterSpacing: -0.5 },
    "headline-lg": { font: "bold", size: 28, lineHeight: 34, letterSpacing: -0.25 },
    "headline-md": { font: "semibold", size: 20, lineHeight: 28, letterSpacing: 0 },
    "title-lg": { font: "semibold", size: 18, lineHeight: 24, letterSpacing: 0 },
    "title-md": { font: "semibold", size: 16, lineHeight: 22, letterSpacing: 0.1 },
    "body-md": { font: "normal", size: 14, lineHeight: 20, letterSpacing: 0.1 },
    "body-sm": { font: "normal", size: 12, lineHeight: 16, letterSpacing: 0.2 },
    label: { font: "semibold", size: 12, lineHeight: 16, letterSpacing: 0.2 },
    "table-header": { font: "bold", size: 12, lineHeight: 14, letterSpacing: 0.3 },
    "code-md": { font: "mono", size: 14, lineHeight: 20, letterSpacing: 0 },
    "code-sm": { font: "mono", size: 12, lineHeight: 16, letterSpacing: 0 },
    caption: { font: "mono", size: 12, lineHeight: 16, letterSpacing: 0 },
    overline: { font: "mono", size: 12, lineHeight: 16, letterSpacing: 0.6 },
} satisfies Record<string, TypeStyle>;

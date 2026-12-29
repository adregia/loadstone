import nativewind from "nativewind/preset";
import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { fontFamilies, typeScale } from "./typography";

const colorNames = [
    "background",
    "foreground",
    "card",
    "surface-low",
    "control",
    "muted",
    "muted-foreground",
    "selected",
    "border",
    "ring",
    "primary",
    "primary-foreground",
    "teal",
    "teal-foreground",
    "teal-soft",
    "teal-soft-foreground",
    "coral",
    "coral-soft",
    "coral-soft-foreground",
    "success",
    "error",
];

const rem = (pixels: number) => `${String(pixels / 16)}rem`;

const typography = plugin((api) => {
    for (const [name, { font, size, lineHeight, letterSpacing }] of Object.entries(typeScale)) {
        // Components come before utilities, so `leading-*` and the rest can adjust a type style.
        api.addComponents({
            [`.text-${name}`]: {
                fontFamily: fontFamilies[font],
                fontSize: rem(size),
                lineHeight: rem(lineHeight),
                letterSpacing: rem(letterSpacing),
            },
        });
    }
    // The brand and monospace fonts come only with the type styles that use them.
    const { brand: _brand, mono: _mono, ...families } = fontFamilies;
    for (const [name, fontFamily] of Object.entries(families)) {
        api.addUtilities({ [`.font-${name}`]: { fontFamily } });
    }
});

export default {
    content: [],
    darkMode: "class",
    presets: [nativewind],
    corePlugins: { fontFamily: false, fontSize: false, fontWeight: false },
    theme: {
        colors: Object.fromEntries(
            colorNames.map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`]),
        ),
        borderRadius: {
            sm: "4px",
            DEFAULT: "6px",
            md: "8px",
            lg: "12px",
            xl: "16px",
            full: "9999px",
        },
        // On native a shadow sets variables, and NativeWind remounts a component that gains its
        // first one after mounting. In development it crashes while warning about that. Where a
        // shadow can come and go, start from `shadow-none`, which sets the same variables.
        boxShadow: { none: "0 0 #0000", xs: "0 1px 2px var(--shadow)" },
    },
    plugins: [typography],
} satisfies Config;

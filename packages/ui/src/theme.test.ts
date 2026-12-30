import { readFileSync } from "node:fs";
import postcss, { type Declaration } from "postcss";
import tailwindcss from "tailwindcss";
import { expect, test } from "vitest";
import preset from "./tailwind-preset";

const theme = readFileSync(`${import.meta.dirname}/theme.css`, "utf8");

async function compile(classes: string[]) {
    const config = { content: [{ raw: classes.join(" ") }], presets: [preset] };
    const { root } = await postcss(tailwindcss(config)).process(theme, { from: undefined });
    const declarations: Declaration[] = [];
    root.walkDecls((declaration) => void declarations.push(declaration));
    return declarations;
}

function variables(selector: string) {
    const names = new Set<string>();
    postcss.parse(theme).walkRules(selector, (rule) => {
        rule.walkDecls((declaration) => void names.add(declaration.prop));
    });
    return names;
}

test("light and dark set the same variables", () => {
    expect(variables(".dark:root")).toEqual(variables(":root"));
});

test("every color and shadow class uses a variable that the theme sets", async () => {
    const colors = Object.keys(preset.theme.colors).map((name) => `bg-${name}`);
    const declarations = await compile([...colors, "shadow-xs", "shadow-lg", "shadow-highlight"]);
    const used = declarations.flatMap(({ value }) =>
        [...value.matchAll(/var\((--(?!tw-)[\w-]+)/g)].map(([, name]) => name),
    );
    expect(new Set(used)).toEqual(variables(":root"));
});

test("the brand gradient is the same on Web and native", async () => {
    const declarations = await compile(["bg-brand"]);
    const value = (prop: string) =>
        declarations.findLast((declaration) => declaration.prop === prop)?.value;
    expect(value("background-image")).toContain("linear-gradient");
    expect(value("-rn-background-image")).toBe(`"${String(value("background-image"))}"`);
});

test.each([
    [["text-code-sm"], "MapleMono_500Medium"],
    [["text-brand-wordmark"], "SpaceGrotesk_700Bold"],
    [["text-body-md", "font-semibold"], "DMSans_600SemiBold"],
])("%j selects %s", async (classes, family) => {
    const families = (await compile(classes)).filter(({ prop }) => prop === "font-family");
    expect(families.at(-1)?.value).toBe(family);
});

test.each([
    ["leading-8", "line-height", "2rem"],
    ["tracking-wide", "letter-spacing", "0.025em"],
])("%s adjusts a type token", async (adjustment, prop, expected) => {
    const declarations = await compile(["text-body-md", adjustment]);
    expect(declarations.findLast((declaration) => declaration.prop === prop)?.value).toBe(expected);
});

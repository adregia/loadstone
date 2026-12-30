/// <reference types="vite/types/importMeta.d.ts" />
import { expect, test, vi } from "vitest";
import { sections } from "./sections";
import { views } from "./views";

vi.mock("react-native-svg", () => ({}));

const files = Object.keys(import.meta.glob("../app/**/[!_+]*.tsx"));
const routes = files.map((file) => file.replace(/^\.\.\/app|\/\([^/]*\)|(index)?\.tsx$/g, ""));

test.each([...sections, ...views])("$label opens a route: $href", ({ href }) => {
    expect(routes).toContain(href);
});

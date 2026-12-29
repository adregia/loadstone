import { extendTailwindMerge } from "tailwind-merge";
import { typeScale } from "./typography";

export const cn = extendTailwindMerge({
    extend: {
        classGroups: {
            "bg-image": ["bg-brand"],
            "font-size": [{ text: Object.keys(typeScale) }],
        },
        conflictingClassGroups: {
            "font-size": ["font-family", "font-weight", "leading", "tracking"],
        },
    },
});

// Tailwind only watches what a config imports by relative path. A package import here would
// leave a running dev server with the old preset.
import preset from "../../packages/ui/src/theme/tailwind-preset.ts";

export default {
    content: ["./src/**/*.tsx", "../../packages/ui/src/**/*.tsx"],
    presets: [preset],
    theme: {
        extend: {
            spacing: {
                "phone-header": "61px",
                "phone-header-tabs": "117px",
                "program-bar": "100px",
            },
        },
    },
};

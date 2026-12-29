// NativeWind publishes an empty declaration file for its preset.
declare module "nativewind/preset" {
    import type { Config } from "tailwindcss";
    const preset: Config;
    export default preset;
}

const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const treeShaking = process.env.EXPO_UNSTABLE_TREE_SHAKING;
if (treeShaking && !["0", "false"].includes(treeShaking)) {
    throw new Error(
        "Unset EXPO_UNSTABLE_TREE_SHAKING: it strips NativeWind styles from native bundles.",
    );
}

const config = getDefaultConfig(__dirname);
// On the Web, expo-sqlite and Workload each load a `.wasm` file.
config.resolver.assetExts.push("wasm");

module.exports = withNativeWind(config, {
    input: require.resolve("@loadstone/ui/theme.css"),
    inlineRem: 16,
    disableTypeScriptGeneration: true,
});

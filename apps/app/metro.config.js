const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const treeShaking = process.env.EXPO_UNSTABLE_TREE_SHAKING;
if (treeShaking && !["0", "false"].includes(treeShaking)) {
    throw new Error(
        "Unset EXPO_UNSTABLE_TREE_SHAKING: it strips NativeWind styles from native bundles.",
    );
}

module.exports = withNativeWind(getDefaultConfig(__dirname), {
    input: require.resolve("@loadstone/ui/theme.css"),
    inlineRem: 16,
    disableTypeScriptGeneration: true,
});

const { getDefaultConfig } = require("expo/metro-config");

const treeShaking = process.env.EXPO_UNSTABLE_TREE_SHAKING;
if (treeShaking && !["0", "false"].includes(treeShaking)) {
    throw new Error(
        "Unset EXPO_UNSTABLE_TREE_SHAKING: it strips NativeWind styles from native bundles.",
    );
}

module.exports = getDefaultConfig(__dirname);

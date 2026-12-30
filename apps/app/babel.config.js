module.exports = (api) => {
    api.cache(true);
    return {
        // The migrations import SQL files as text.
        plugins: [[require.resolve("babel-plugin-inline-import"), { extensions: [".sql"] }]],
        presets: [[require.resolve("babel-preset-expo"), { jsxImportSource: "nativewind" }]],
    };
};

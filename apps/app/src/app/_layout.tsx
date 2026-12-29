import "@loadstone/ui/theme.css";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { fonts } from "@loadstone/ui";

export default function RootLayout() {
    const [loaded, error] = useFonts(fonts);

    useEffect(() => {
        if (error) console.error("The fonts didn't load. Text uses the system font.", error);
    }, [error]);

    if (!loaded && !error) return null;
    return <Stack screenOptions={{ headerShown: false }} />;
}

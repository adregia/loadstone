import "@loadstone/ui/theme.css";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { fonts, FrostBackdrop, PortalHost } from "@loadstone/ui";
import { startTheme } from "../theme/theme";

void SplashScreen.preventAutoHideAsync();
startTheme();

export default function RootLayout() {
    const [loaded, error] = useFonts(fonts);
    const settled = loaded || error !== null;

    useEffect(() => {
        if (error) console.error("The fonts didn't load. Text uses the system font.", error);
    }, [error]);

    useEffect(() => {
        if (settled) SplashScreen.hide();
    }, [settled]);

    if (!settled) return null;
    return (
        <FrostBackdrop className="flex-1" over={<PortalHost />}>
            <Stack screenOptions={{ headerShown: false }} />
        </FrostBackdrop>
    );
}

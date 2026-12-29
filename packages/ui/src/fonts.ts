import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { MapleMono_500Medium } from "./maple-mono";
import type { fontFamilies } from "./typography";

type FontFamily = (typeof fontFamilies)[keyof typeof fontFamilies];

export const fonts: Record<FontFamily, number> = {
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    SpaceGrotesk_700Bold,
    MapleMono_500Medium,
};

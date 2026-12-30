import type { ReactNode } from "react";
import { View } from "react-native";
import { cn } from "../utils/cn";

interface SchemeContentProps {
    light: ReactNode;
    dark: ReactNode;
    className?: string;
}

/** Classes choose the content, because prerendered HTML can't know the color scheme. */
export function SchemeContent({ light, dark, className }: SchemeContentProps) {
    return (
        <>
            <View className={cn(className, "dark:hidden")}>{light}</View>
            <View className={cn(className, "hidden dark:flex")}>{dark}</View>
        </>
    );
}

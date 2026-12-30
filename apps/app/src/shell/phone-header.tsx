import type { ReactNode } from "react";
import { View } from "react-native";
import { BrandMark, Frost, Text } from "@loadstone/ui";
import { ThemeButton } from "../theme/theme-button";

interface PhoneHeaderProps {
    fileName?: string;
    children?: ReactNode;
}

export function PhoneHeader({ fileName, children }: PhoneHeaderProps) {
    const height = children ? "h-phone-header-tabs" : "h-phone-header";
    return (
        <Frost className="absolute inset-x-0 top-0 pt-safe shadow-xs md:hidden">
            <View className={`justify-center gap-2.5 border-b border-border/80 px-4 ${height}`}>
                <View className="flex-row items-center justify-between gap-2.5">
                    <View className="shrink flex-row items-center gap-2.5">
                        <BrandMark className="size-8" />
                        <View className="shrink">
                            <Text className="text-brand-wordmark-sm">Loadstone</Text>
                            {fileName && (
                                <Text
                                    numberOfLines={1}
                                    className="text-code-sm text-muted-foreground"
                                >
                                    {fileName}
                                </Text>
                            )}
                        </View>
                    </View>
                    <ThemeButton />
                </View>
                {children}
            </View>
        </Frost>
    );
}

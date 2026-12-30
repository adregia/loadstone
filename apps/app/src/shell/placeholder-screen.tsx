import type { ComponentProps } from "react";
import { View } from "react-native";
import { Text } from "@loadstone/ui";
import { Screen } from "./screen";

interface PlaceholderScreenProps {
    title: string;
    under: ComponentProps<typeof Screen>["under"];
}

export function PlaceholderScreen({ title, under }: PlaceholderScreenProps) {
    return (
        <Screen under={under}>
            <View className="gap-1 p-4 md:p-6">
                <Text role="heading" aria-level={1} className="text-headline-lg">
                    {title}
                </Text>
                <Text className="text-muted-foreground">This screen isn’t built yet.</Text>
            </View>
        </Screen>
    );
}

import type { ReactNode } from "react";
import { View } from "react-native";
import { FrostBackdrop, Text } from "@loadstone/ui";
import { PhoneHeader } from "./phone-header";
import { Screen } from "./screen";

interface SectionScreenProps {
    title?: string;
    children: ReactNode;
}

export function SectionScreen({ title, children }: SectionScreenProps) {
    return (
        <FrostBackdrop className="flex-1" over={<PhoneHeader />}>
            <Screen under="section">
                <View className="w-full max-w-[640px] gap-6 p-4 md:p-6">
                    {title && (
                        <Text role="heading" aria-level={1} className="text-headline-lg">
                            {title}
                        </Text>
                    )}
                    {children}
                </View>
            </Screen>
        </FrostBackdrop>
    );
}

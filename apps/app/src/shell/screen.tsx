import type { ReactNode } from "react";
import { ScrollView } from "react-native";

const variants = {
    program:
        "pb-safe-offset-bottom-bar pt-safe-offset-phone-header-tabs md:pb-safe md:pt-safe-offset-program-bar",
    section: "pb-safe-offset-bottom-bar pt-safe-offset-phone-header md:pb-safe md:pt-safe",
};

interface ScreenProps {
    under: keyof typeof variants;
    children: ReactNode;
}

export function Screen({ under, children }: ScreenProps) {
    return (
        <ScrollView
            role="main"
            className="flex-1 bg-background"
            contentContainerClassName={variants[under]}
        >
            {children}
        </ScrollView>
    );
}
